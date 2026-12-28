import com.google.gson.*;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.*;
import java.util.concurrent.TimeUnit;

// Same protocol as the other images: the student's file is compiled once, here
// with the Kotlin compiler, and each case runs in its own JVM. The JVM calls the
// entry point through Driver, which turns the case's JSON arguments into values.
// Only /tmp is writable in the container.
public class Harness {
    static final String COMPILER = "/opt/kotlinc/lib/*";
    static final String RUNTIME = "/opt/kotlinc/lib/kotlin-stdlib.jar:/opt/kotlinc/lib/kotlin-reflect.jar:"
            + "/opt/kotlinc/lib/annotations-13.0.jar";
    static final long COMPILE_TIMEOUT_MS = 45_000;

    public static void main(String[] argv) throws Exception {
        JsonObject payload;
        try {
            String input = new String(System.in.readAllBytes(), StandardCharsets.UTF_8);
            payload = JsonParser.parseString(input).getAsJsonObject();
        } catch (Exception e) {
            emit(err("Entrada inválida para o executor"));
            return;
        }

        String code = str(payload, "code");
        String mode = str(payload, "mode");
        String entry = str(payload, "entryPoint");
        long timeoutMs = payload.has("caseTimeoutMs") && !payload.get("caseTimeoutMs").isJsonNull()
                ? payload.get("caseTimeoutMs").getAsLong() : 5000;
        List<String> stdins = new ArrayList<>();
        if (payload.has("stdins") && payload.get("stdins").isJsonArray())
            for (JsonElement e : payload.getAsJsonArray("stdins"))
                stdins.add(e.isJsonNull() ? "" : e.getAsString());

        if (!"function".equals(mode)) {
            emit(err("Kotlin só roda no formato de função."));
            return;
        }
        if (entry.isBlank() || !entry.matches("[A-Za-z_][A-Za-z0-9_]*")) entry = "solve";

        Path dir = Files.createTempDirectory(Paths.get("/tmp"), "sub");
        Path source = dir.resolve("Solution.kt");
        Files.writeString(source, code);

        Proc comp = run(List.of(
                "java", "-XX:+UseSerialGC", "-XX:TieredStopAtLevel=1", "-XX:+PerfDisableSharedMem", "-Xmx640m",
                "-cp", COMPILER, "org.jetbrains.kotlin.cli.jvm.K2JVMCompiler",
                "-d", dir.toString(), source.toString()), dir, null, COMPILE_TIMEOUT_MS);
        if (comp.exit() != 0) {
            String msg = !comp.err().isBlank() ? comp.err() : comp.out();
            if (comp.timedOut()) msg = "A compilação demorou demais. Confira se há um loop sem fim no código.";
            emit(err(trunc(msg.isBlank() ? "Erro de compilação" : msg, 4000)));
            return;
        }

        JsonArray results = new JsonArray();
        for (String in : stdins) {
            Proc r = run(List.of(
                    "java", "-XX:+UseSerialGC", "-XX:TieredStopAtLevel=1",
                    "-XX:+PerfDisableSharedMem", "-Xss8m", "-Xmx256m",
                    "-cp", RUNTIME + ":/opt/harness:/opt/gson.jar:" + dir,
                    "Driver", "SolutionKt", entry), dir, in, timeoutMs);
            JsonObject o = new JsonObject();
            o.addProperty("stdout", trunc(r.out(), 100_000));
            o.addProperty("stderr", trunc(r.err(), 4000));
            o.addProperty("exitCode", r.timedOut() ? 124 : r.exit());
            o.addProperty("timedOut", r.timedOut());
            results.add(o);
        }
        JsonObject root = new JsonObject();
        root.add("compileOutput", JsonNull.INSTANCE);
        root.add("results", results);
        System.out.print(root);
    }

    record Proc(String out, String err, int exit, boolean timedOut) {}

    // stdout/stderr are drained on threads, or a big output blocks on the pipe.
    static Proc run(List<String> cmd, Path dir, String stdin, long timeoutMs) throws Exception {
        Process p = new ProcessBuilder(cmd).directory(dir.toFile()).start();
        ByteArrayOutputStream ob = new ByteArrayOutputStream();
        ByteArrayOutputStream eb = new ByteArrayOutputStream();
        Thread to = pump(p.getInputStream(), ob);
        Thread te = pump(p.getErrorStream(), eb);
        try (OutputStream os = p.getOutputStream()) {
            if (stdin != null) os.write(stdin.getBytes(StandardCharsets.UTF_8));
        } catch (IOException ignored) {
        }
        boolean ok = p.waitFor(timeoutMs, TimeUnit.MILLISECONDS);
        boolean timedOut = !ok;
        if (timedOut) {
            p.destroyForcibly();
            p.waitFor();
        }
        to.join(2000);
        te.join(2000);
        int exit = timedOut ? 124 : p.exitValue();
        return new Proc(ob.toString(StandardCharsets.UTF_8), eb.toString(StandardCharsets.UTF_8), exit, timedOut);
    }

    static Thread pump(InputStream in, ByteArrayOutputStream buf) {
        Thread t = new Thread(() -> {
            try {
                in.transferTo(buf);
            } catch (IOException ignored) {
            }
        });
        t.setDaemon(true);
        t.start();
        return t;
    }

    static String str(JsonObject o, String k) {
        return o.has(k) && !o.get(k).isJsonNull() ? o.get(k).getAsString() : "";
    }

    static String trunc(String s, int n) {
        return s.length() > n ? s.substring(0, n) : s;
    }

    static JsonObject err(String msg) {
        JsonObject o = new JsonObject();
        o.addProperty("compileOutput", msg);
        o.add("results", new JsonArray());
        return o;
    }

    static void emit(JsonObject o) {
        System.out.print(o);
    }
}

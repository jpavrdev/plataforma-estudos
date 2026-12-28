import com.google.gson.*;
import com.google.gson.stream.JsonReader;
import java.lang.reflect.*;

// Calls the student's Kotlin function with the arguments of one case and prints
// the return as JSON. Arguments: the facade class (Solution.kt compiles to
// SolutionKt) and the entry point name; the arguments arrive on stdin as a JSON
// array, in the order of the function's parameters.
public class Driver {
    public static void main(String[] a) throws Exception {
        String entry = a.length > 1 ? a[1] : "solve";
        Gson gson = new GsonBuilder().disableHtmlEscaping().setObjectToNumberStrategy(Driver::readNumber).create();
        String in = new String(System.in.readAllBytes(), java.nio.charset.StandardCharsets.UTF_8).trim();
        JsonArray args = in.isEmpty() ? new JsonArray() : JsonParser.parseString(in).getAsJsonArray();

        Class<?> owner;
        try {
            owner = Class.forName(a[0]);
        } catch (ClassNotFoundException e) {
            System.err.println("A função precisa ficar no nível do arquivo Solution.kt, fora de class ou object.");
            System.exit(1);
            return;
        }
        Method method = null;
        int declared = -1;
        for (Method m : owner.getDeclaredMethods()) {
            if (!m.getName().equals(entry) || m.isSynthetic() || m.isBridge()) continue;
            declared = m.getParameterCount();
            if (declared == args.size()) {
                method = m;
                break;
            }
        }
        if (method == null) {
            System.err.println(declared < 0
                    ? "Crie a função " + entry + " no arquivo Solution.kt, com os parâmetros do caso."
                    : "A função " + entry + " declara " + declared + " parâmetro(s), mas o caso chama com "
                      + args.size() + ". Mantenha a assinatura que veio no starter.");
            System.exit(1);
        }
        method.setAccessible(true);

        Type[] types = method.getGenericParameterTypes();
        Object[] call = new Object[types.length];
        for (int i = 0; i < types.length; i++) {
            try {
                call[i] = gson.fromJson(args.get(i), types[i]);
            } catch (RuntimeException e) {
                System.err.println("O argumento " + (i + 1) + " não bate com o tipo declarado no parâmetro: " + e.getMessage());
                System.exit(1);
            }
        }

        // Whatever the student prints goes to stderr: stdout carries only the return.
        java.io.PrintStream out = System.out;
        System.setOut(System.err);
        Object result;
        try {
            result = method.invoke(null, call);
        } catch (InvocationTargetException e) {
            Throwable cause = e.getCause();
            System.err.print("Exception in thread \"main\" " + cause);
            for (StackTraceElement frame : cause.getStackTrace()) System.err.print("\n\tat " + frame);
            System.err.println();
            System.exit(1);
            return;
        } finally {
            System.setOut(out);
        }
        System.out.print(gson.toJson(result));
    }

    // A JSON integer arrives as Int when it fits (Long past that), so a number
    // that came from the case compares equal to a plain literal in the code.
    static Number readNumber(JsonReader in) throws java.io.IOException {
        String value = in.nextString();
        try {
            return Integer.valueOf(value);
        } catch (NumberFormatException ignored) {
        }
        try {
            return Long.valueOf(value);
        } catch (NumberFormatException ignored) {
        }
        return new java.math.BigDecimal(value);
    }
}

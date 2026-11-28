// Recebe { code, stdins, caseTimeoutMs, mode, entryPoint } por stdin, escreve o
// programa em /tmp, compila uma vez com go build e roda o binário por caso.
// mode "function": anexa um driver que lê os args (JSON) do stdin, chama a
// função <entry> com os argumentos convertidos por reflexão e imprime o
// retorno em JSON. O driver importa os pacotes básicos e os marca como usados,
// então o código do aluno usa fmt, strings, strconv, math, sort e errors à
// vontade, sem escrever imports.
package main

import (
	"bytes"
	"encoding/json"
	"fmt"
	"os"
	"os/exec"
	"regexp"
	"strings"
	"syscall"
	"time"
)

type payload struct {
	Code          string   `json:"code"`
	Stdins        []string `json:"stdins"`
	CaseTimeoutMs int      `json:"caseTimeoutMs"`
	Mode          string   `json:"mode"`
	EntryPoint    string   `json:"entryPoint"`
}

type result struct {
	Stdout   string `json:"stdout"`
	Stderr   string `json:"stderr"`
	ExitCode int    `json:"exitCode"`
	TimedOut bool   `json:"timedOut"`
}

type reply struct {
	CompileOutput *string  `json:"compileOutput"`
	Results       []result `json:"results"`
}

// Prelude: pacotes básicos (do aluno) e do driver, todos importados num bloco
// só e marcados como usados, para o código do aluno não escrever imports nem
// brigar com "imported and not used" nos dois modos.
const prelude = `package main

import (
	"encoding/json"
	"errors"
	"fmt"
	"math"
	"os"
	"reflect"
	"sort"
	"strconv"
	"strings"
	"unicode"
)

var (
	_ = errors.New
	_ = fmt.Println
	_ = json.Marshal
	_ = math.Abs
	_ = os.Stdin
	_ = reflect.ValueOf
	_ = sort.Ints
	_ = strconv.Itoa
	_ = strings.TrimSpace
	_ = unicode.IsLetter
)

`

// Driver do modo function: lê os args JSON do stdin, chama a função pelo nome
// por reflexão (convertendo cada argumento pro tipo declarado do parâmetro) e
// imprime o retorno em JSON.
func driver(entry string) string {
	return `func main() {
	var __args []interface{}
	if err := json.NewDecoder(os.Stdin).Decode(&__args); err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(1)
	}
	__fn := reflect.ValueOf(` + entry + `)
	__t := __fn.Type()
	__in := make([]reflect.Value, 0, len(__args))
	for __i, __a := range __args {
		__in = append(__in, __coerce(__a, __t.In(__i)))
	}
	__out := __fn.Call(__in)
	__b, err := json.Marshal(__out[0].Interface())
	if err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(1)
	}
	fmt.Println(string(__b))
}

func __coerce(a interface{}, t reflect.Type) reflect.Value {
	switch t.Kind() {
	case reflect.String:
		return reflect.ValueOf(a.(string))
	case reflect.Int, reflect.Int64:
		return reflect.ValueOf(int(a.(float64))).Convert(t)
	case reflect.Float64:
		return reflect.ValueOf(a.(float64))
	case reflect.Bool:
		return reflect.ValueOf(a.(bool))
	case reflect.Slice:
		if t == reflect.TypeOf([]interface{}{}) {
			return reflect.ValueOf(a)
		}
	}
	return reflect.ValueOf(a)
}
`
}

func main() {
	var dados payload
	if err := json.NewDecoder(os.Stdin).Decode(&dados); err != nil {
		fmt.Fprintln(os.Stderr, "payload inválido:", err)
		os.Exit(1)
	}
	entry := dados.EntryPoint
	if entry == "" {
		entry = "solve"
	}
	if !regexp.MustCompile(`^[A-Za-z_][A-Za-z0-9_]*$`).MatchString(entry) {
		entry = "solve"
	}

	var program string
	if dados.Mode == "function" {
		program = prelude + dados.Code + "\n" + driver(entry)
	} else {
		program = prelude + dados.Code
	}
	if err := os.WriteFile("/tmp/main.go", []byte(program), 0o644); err != nil {
		fmt.Fprintln(os.Stderr, err)
		os.Exit(1)
	}

	build := exec.Command("go", "build", "-o", "/tmp/prog", "/tmp/main.go")
	build.Env = append(os.Environ(),
		"GOCACHE=/tmp/gocache", "GOPATH=/tmp/gopath", "HOME=/tmp", "GOFLAGS=-mod=mod", "GO111MODULE=off")
	var buildErr bytes.Buffer
	build.Stderr = &buildErr
	if err := build.Run(); err != nil {
		msg := buildErr.String()
		if msg == "" {
			msg = err.Error()
		}
		if len(msg) > 4000 {
			msg = msg[:4000]
		}
		json.NewEncoder(os.Stdout).Encode(reply{CompileOutput: &msg, Results: []result{}})
		return
	}

	timeout := time.Duration(dados.CaseTimeoutMs) * time.Millisecond
	if timeout <= 0 {
		timeout = 5 * time.Second
	}
	results := make([]result, 0, len(dados.Stdins))
	for _, stdin := range dados.Stdins {
		cmd := exec.Command("/tmp/prog")
		cmd.Stdin = strings.NewReader(stdin)
		var out, errBuf bytes.Buffer
		cmd.Stdout = &out
		cmd.Stderr = &errBuf
		if err := cmd.Start(); err != nil {
			results = append(results, result{Stderr: err.Error(), ExitCode: 1})
			continue
		}
		done := make(chan error, 1)
		go func() { done <- cmd.Wait() }()
		select {
		case <-time.After(timeout):
			_ = cmd.Process.Kill()
			_, _ = syscall.Wait4(cmd.Process.Pid, nil, 0, nil)
			results = append(results, result{Stdout: truncate(out.String(), 100000), ExitCode: 124, TimedOut: true})
		case err := <-done:
			code := 0
			if err != nil {
				code = 1
				if exitErr, ok := err.(*exec.ExitError); ok {
					code = exitErr.ExitCode()
				}
			}
			results = append(results, result{
				Stdout:  truncate(out.String(), 100000),
				Stderr:  truncate(errBuf.String(), 4000),
				ExitCode: code,
			})
		}
	}
	json.NewEncoder(os.Stdout).Encode(reply{CompileOutput: nil, Results: results})
}

func truncate(s string, n int) string {
	if len(s) <= n {
		return s
	}
	return s[:n]
}

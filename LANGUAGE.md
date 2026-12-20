# TensorScript 0.1 language and interchange

A source file uses UTF-8, one statement per line. Whitespace around syntax is optional where unambiguous. A # starts a comment through the end of its line. A name begins with an ASCII letter and contains up to 32 ASCII letters, digits or underscores in total. Names are case sensitive. The word assert is reserved.

```text
definition  ::= name "=" operation "(" argument ("," argument)* ")"
assertion   ::= "assert" name "=" name
argument    ::= name | integer
integer     ::= ("+" | "-")? digit{1,12}
```

Definitions bind once. Each reference must name a preceding definition. There are no implicit broadcasts or coercions. Split nested operations into separate definitions. All vectors are columns in the standard basis of ℤ³. Maps are endomorphisms represented in that basis.

| Expression | Arguments | Result |
| --- | --- | --- |
| vector | Three integers | Vector |
| matrix | Nine integers in row order | Map |
| add, sub | Two maps or two vectors | Same kind, componentwise |
| compose(A,B) | Two maps | AB, with B acting first |
| apply(A,x) | Map and vector | Vector with component i equal to Σⱼ Aᵢⱼ xⱼ |
| assert x = y | Two values of identical kind | Componentwise equality |

Limits are 32,768 UTF-16 code units of source, 2,048 lines, 1–40 definitions, 0–20 assertions, 12 digits per input and at most 256 digits per stored component. Evaluation rejects overflow of the declared bound. The CLI accepts at most 128 KiB of input.

## Interchange contract

`compile` and `readProgram` produce a graph tagged `tensorscript/1`. The only top-level fields are format, nodes and checks. Nodes carry name, kind (map or vector), op, args and line. Literal arguments are canonical signed decimal strings with no plus, leading zeros or negative zero. Other arguments are names. Checks carry left, right and line. Positions are unique, one-based, increasing within each list. The reader rebuilds types and validates references, sizes and field names. Computed values and verification status cannot be supplied as program fields.

`print` reconstructs canonical source with original statement positions. The required invariant is compile(print(readProgram(p))) = readProgram(p). Comments, trailing whitespace and original number spelling are outside this guarantee. `evaluate` returns values by name and checks in assertion order. A false assertion does not erase the trace.

Breaking graph semantics require a new format tag, a migration note and compatibility fixtures. Unsupported versions must fail explicitly. The command output for Workbench is a one-way projection. Keep the source or JSON for round trips.

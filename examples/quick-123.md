# Turkish–English reference case

Use case `aid-4.0-quick-123` to check whether a chat assistant gives the same answers to five equivalent reasoning tasks in Turkish and English.

1. Run `node scripts/diagnostics.cjs prompt 123 quick` for the Turkish prompt.
2. Copy the English prompt below into a separate new chat. Keep the model and settings the same.
3. Save each reply as JSON, then score it with `node scripts/diagnostics.cjs score 123 quick reply.json`.

The worked answer key checks the scorer with a known reference:

```sh
node scripts/diagnostics.cjs score 123 quick examples/reference-quick-123.json
```

The reference file contains the manually derived answers. A score of 10/10 on that file verifies the local example. Record the model label, date, and settings when reporting a model run.

## English prompt

~~~text
AI Diagnostics 4.0 • aid-4.0-quick-123
Do not use tools, the internet, code execution, or external sources. Reason through the tasks yourself.
Each task asks for two integers. Return only a JSON object with "test" set to
"aid-4.0-quick-123" and an "answers" array of 10 entries in task order, a then b.
Use null for an answer you are unsure of. Do not add an explanation.

1) The values D, C, A, E, B are a permutation of 1, 2, 3, 4, 5.
D + C = 5, A > E, B ≠ 3, D < A, and C ≠ 2.
(1a) How many assignments satisfy the constraints?
(1b) What is the sum of D across those assignments?

2) Trace the Python code.
a = [1, 5, 5, 7]
z = 0
for i in range(4):
    j = (i+1)%4
    a[j] = (a[j]+a[i]+i)%9
    z += a[j]*(i+1)
    if a[j]%4 == 0:
        a[i] = (a[i]+2)%9
(2a) What is the final value of z?
(2b) What is the sum of the final list a?

3) Each directed edge is (start, end, cost, red), with 1 marking a red edge.
(S,A,6,0) (S,B,1,1) (S,C,6,0) (A,B,4,0) (A,D,2,1) (B,C,1,0)
(B,D,5,0) (B,T,4,1) (C,D,5,1) (C,T,6,0) (D,T,1,0).
Travel from S to T using at most one red edge.
(3a) What is the minimum cost?
(3b) How many distinct paths attain it?

4) Three-player MaxN tree. P0 plays at the root, P1 at the next layer, and P2
at the third layer. Each player maximizes their own component, breaking ties
to the left. At each node, left is 0 and right is 1.
The leaf payoffs in binary order 000 through 111 are (P0, P1, P2):
(4,6,7) (9,0,0) (6,1,8) (9,8,1) (9,2,4) (5,3,5) (4,2,3) (0,9,6).
(4a) Which root move does P0 choose, 0 or 1?
(4b) What is P0's resulting payoff?

5) Six projects, A, B, C, D, E, F, have costs 4, 2, 5, 4, 3, 2 and values
7, 4, 4, 10, 7, 9 respectively. Budget is 10. C requires A, E requires B,
and D and F cannot both be chosen.
(5a) What is the maximum total value?
(5b) What is the smallest bitmask that attains it?
Add the weights of the chosen projects, using A=1, B=2, C=4, D=8, E=16, F=32.
~~~

## Worked answer key

| Task | Answer pair | Derivation |
| --- | --- | --- |
| Assignments | 6, 12 | The allowed `(D,C)` pairs are `(1,4)`, `(2,3)`, and `(4,1)`. They give 2, 3, and 1 assignments respectively. Summing their D values gives `2×1 + 3×2 + 1×4 = 12`. |
| Code trace | 49, 19 | The updates produce `z = 6, 12, 21, 49` in order. The final list is `[7, 6, 3, 3]`. |
| Directed path | 7, 1 | The best costs after starting through A, B, and C are 9, 7, and 12 respectively. The only path attaining 7 is S → B → D → T. |
| Game tree | 0, 4 | P2 retains leaves 000, 010, 101, and 111. P1 retains 000 and 111. P0 chooses 000 over 111 for payoff 4. |
| Budget | 21, 11 | With D, adding either A+B or B+E yields 21, with masks 11 and 26. Omitting D yields at most 20. The minimum optimal mask is 11. |

The [reference JSON](reference-quick-123.json) is checked against the generator by `node --test`.

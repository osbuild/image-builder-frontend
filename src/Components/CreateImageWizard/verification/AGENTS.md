# Wizard verification

Validation and verification answer different questions. Keep them separate.

- **Validation** checks the input against local rules. It is synchronous
  and does not depend on a query. For example: is the blueprint name present
  and well formed?
- **Verification** checks the input against external state. Its answer may
  arrive asynchronously. For example: is that name already taken? A cached
  answer is still verification.

Verification hooks return only verification results, never local validation
errors. Unrelated validation errors must not prevent a verification lookup.

UI consumers run both checks separately. They can use both results to choose
which message to show or derive a single navigation status.

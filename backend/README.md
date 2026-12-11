# Backend

## One-time Admin bootstrap

Admin accounts are not created through public registration or an HTTP endpoint.
The first Admin must be created from an interactive terminal in this directory.

1. Add `ADMIN_BOOTSTRAP_ENABLED=true` to `backend/.env`.
2. From the backend directory, run:

   ```powershell
   npm run admin:bootstrap
   ```

3. Enter the Admin name, email, age, password, and password confirmation. The
   password input is hidden.
4. After the account is created, immediately set
   `ADMIN_BOOTSTRAP_ENABLED=false` or remove the variable from `backend/.env`.

The command aborts if any Admin already exists, does not expose a public Admin
creation route, and never modifies existing User accounts. It also requires an
interactive terminal and must be run from the backend directory.

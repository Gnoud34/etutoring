# Conventional Commit Guide

This guide defines a consistent commit message format to ensure clear and structured git history.

## Commit Message Format
Each commit message should follow this format:
```
<type>(<scope>): <short description>
```
**Example:**
```
feat(auth): add Google login support 
```
---
## Commit Types

| Type     | Description |
|----------|------------|
| **feat** | Introducing a new feature |
| **fix**  | Fixing a bug |
| **refactor** | Code changes that improve structure but do not add new features or fix bugs |
| **perf** | Performance improvements |
| **docs** | Changes to documentation only |
| **style** | Code style changes (e.g., formatting, missing semi-colons) |
| **test** | Adding or modifying tests |
| **chore** | Maintenance tasks (e.g., updating dependencies, build tools) |
| **ci** | Changes related to CI/CD pipeline |
| **revert** | Reverting a previous commit |

---

## Commit Scope (Optional)

The **scope** indicates the affected module or feature.  
Examples: `auth`, `ui`, `database`, `api`, `chat`, `email`.

**Examples:**
```
feat(chat): enable real-time messaging with Supabase
```
---

## 🔹 Writing Good Commit Messages

✔ **Do:**
- ✅ `fix(api): resolve issue with data fetch timeout`
- ✅ `feat(profile): add avatar upload support`
- ✅ `chore(deps): update Prisma to latest version`

❌ **Avoid:**
- ❌ `fixed bug`
- ❌ `update stuff`
- ❌ `some changes`

---
> [!IMPORTANT]
> Following this guide ensures clarity and consistency in our project. 🚀

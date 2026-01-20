# UI Coding Standards

## Component Library

This project uses **shadcn/ui** as the exclusive component library.

### Rules

- **ONLY** use shadcn/ui components for all UI elements
- **DO NOT** create custom components
- If a UI pattern is needed, find the appropriate shadcn/ui component or composition of components

### Adding Components

Install shadcn/ui components as needed:

```bash
npx shadcn@latest add button
npx shadcn@latest add card
npx shadcn@latest add input
# etc.
```

## Date Formatting

Use **date-fns** for all date formatting.

### Standard Date Format

Dates should be formatted with ordinal day, abbreviated month, and full year:

```
1st Sep 2025
2nd Aug 2025
3rd Jan 2026
4th Jun 2024
```

### Implementation

```typescript
import { format } from "date-fns";

// Use the 'do MMM yyyy' format string
const formattedDate = format(new Date(), "do MMM yyyy");
// Output: "19th Jan 2026"
```

### Format Reference

| Token | Description | Example |
|-------|-------------|---------|
| `do` | Day with ordinal | 1st, 2nd, 3rd, 4th |
| `MMM` | Abbreviated month | Jan, Feb, Mar |
| `yyyy` | Full year | 2025, 2026 |

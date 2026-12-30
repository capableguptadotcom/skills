## Skill problem: csv-export - drops the header row

**Host and model:** Claude Code

### What happened

- **Asked:** export a table for another system to import.
- **The skill led the agent to:** write the rows of /d/clients/orion/orders/export.py's table with no header row.
- **Correction:** the user asked for the column names, and pointed at E:/clients/orion/import-spec.txt.
- **Expected:** a header row, unless the user asks for none.

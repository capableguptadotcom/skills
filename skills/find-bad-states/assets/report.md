# State map: <scope>

## <Machine name> (`<file>`)

```mermaid
<diagram from state_chart.py>
```

- **<Finding, worst first>.** <Sequence of events from the first state.> <What goes wrong for the user or the business.> `<file:line>`. Fix: <what removes the cause>.

<Repeat for each machine with findings.>

## Cleared

- <Machine> (`<file>`): <what makes it safe>.

## Not checked

<Paths, actors or failures this did not cover, and whether any finding was confirmed by running anything.>

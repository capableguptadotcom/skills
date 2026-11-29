# Plan: Show an "Edited" label on each saved answer the respondent has corrected

Written against `codex/focus-gesture-handoff` (after `0f9aa87`). The [module map](../module-map.md) describes `937fd74`. Since then `participant-projection.ts`, `AssessmentSession.tsx` and `HandsFreeScreen.tsx` have changed, and the line references below were checked against the newer source.

## Decisions

| Decision | Choice | Source or reason |
| --- | --- | --- |
| What counts as edited | A saved answer whose current wording comes from an accepted **correction**, i.e. `corrections.length > 0` on the answer. | [Glossary: Correction, Current answer](../../GLOSSARY.md#words-and-their-interpretation). Both methods already record this: [conversation.ts:264](../../backend/src/sessions/conversation.ts), [legacy-session.ts:170](../../backend/src/sessions/legacy-session.ts). |
| Draft changes before Send | Not edited. | Glossary: *Draft*. Only the submitted text becomes saved input. |
| Stale correction (conflict) | The target answer is **not** marked as edited. The stale edit, which the code currently saves as a separate `update` entry, is not marked either. | [ADR 0010](../adr/0010-resolve-competing-corrections.md): the competing edit is not an accepted replacement. The plan does not touch the known gap. |
| When the label appears | Only after the correction is saved and appears in the participant projection. It does not appear while the request is pending or unconfirmed. | Glossary: *Input receipt*. The label reflects saved state, not intent. |
| What the browser receives | A derived `edited: true` flag. It never receives the `corrections` history, `original_text` or `current_source_id`. | Label only (user decision). This also keeps earlier wording off shared devices. |
| Where it appears | On-screen saved answers only: the conversational chat history, the saved-answers list after **End without a report**, the hands-free answer list, and the retained-method review and update lists. | User decision. |
| PDF / screening report | Deferred. | User decision. The report also has its own assembly path ([ADR 0004](../adr/0004-export-the-saved-conclusion.md)). |
| Earlier wording | Not shown. | User decision. |
| Translations | English is final. Hindi, Telugu and Arabic are drafts and need **native-speaker review** before release (see below). | User decision. |

## Open questions

- Native-speaker approval of the Hindi, Telugu and Arabic labels. The team's language reviewers decide. The answer changes only the catalog strings.

## Approach

**Backend: participant projection.** In [participant-projection.ts:62](../../backend/src/sessions/participant-projection.ts), add `edited: true` to an answer when its `corrections` array is non-empty, and omit the field otherwise. Derive it inside the projection and copy no new stored field. Both methods share the `Answer` shape ([legacy-types.ts:39](../../backend/src/sessions/legacy-types.ts)), so one change covers both. Saved sessions need no migration, because their `corrections` arrays already exist. Clients that ignore the new optional field are unaffected.

**Browser type.** Add `edited?: boolean` to `intake_answers` in [api.ts:91](../../frontend/app/api.ts).

**Copy.** Add an `edited` key to each catalog in [report-copy.ts](../../frontend/app/report-copy.ts) so the typed catalog checks cover it. Surfaces that read a different catalog (`i18n.ts`, `hands-free-copy.ts`) take the string from the same source rather than adding a separate translation.

| Locale | Draft | Status |
| --- | --- | --- |
| en | Edited | Final |
| hi | संपादित | **Needs native-speaker review** |
| te | మార్చబడింది | **Needs native-speaker review** |
| ar | معدَّلة (feminine, agreeing with إجابة) | **Needs native-speaker review** |

**Rendering.** Show a small text label next to each saved answer that has `edited`. It is visible text, not colour or an icon alone, and it sits inside the answer's `<article>` so screen readers announce it with the answer. The existing "Edit answer N" button and its aria-label stay as they are. The label goes in these places:

- [AssessmentSession.tsx:355–367](../../frontend/app/AssessmentSession.tsx): saved-answer branch (not the correction form), including long answers rendered through `SavedAnswer`. The same list serves the ended-without-summary view.
- [HandsFreeScreen.tsx:148](../../frontend/app/HandsFreeScreen.tsx): answer list.
- [LegacyUpdates.tsx:108](../../frontend/app/LegacyUpdates.tsx) and [ScreeningExperience.tsx:1052](../../frontend/app/ScreeningExperience.tsx): retained review and update lists.

Follow [DESIGN.md](../../DESIGN.md) for styling, using a muted secondary text style.

**Deliberately left out:** the PDF and report, earlier-wording disclosure, edit counts or timestamps, and any change to correction-conflict handling (ADR 0010 gap).

## Slices

1. **Projection flag.** ✅ **Done** (2026-11-29, on `codex/focus-gesture-handoff` after `3824a94`): test *the participant projection marks only answers with an accepted correction as edited, without exposing history* in `report-account.test.ts` passes, and failed before the projection change. The stale case uses a mismatched `correction_version` on an uncorrected answer, because an uncorrected answer's version changes only through a correction. Done when a backend test (next to the projection assertions in [report-account.test.ts](../../backend/test/functional/report-account.test.ts)) shows that:
   - an uncorrected answer has no `edited`;
   - an answer with an accepted correction has `edited: true` and no `corrections`, `original_text` or `current_source_id`;
   - a stale-version correction leaves the target without `edited`, and the separately saved conflicting entry also has none.
2. **Conversational and hands-free label.** ✅ **Done** (2026-11-29, on `codex/focus-gesture-handoff` after `3dbab3f`): test *the Edited label appears only after the projected answer carries edited, in chat and after ending* in `assessment-session.spec.ts` passes, and failed before the label was rendered. It holds the correction response to check the pending state. After review finding P3 (`f5df739`), the fixture's correction receipt carries the new wording but not `edited`, so the test also shows the saved wording without a label until the projection carries the flag (restored by reload). That revised test passes on its own (`--workers=1`, 2026-11-29); the full-suite run below predates the revision. Test *the hands-free answer list labels only answers the projection marks as edited* in `live-product.spec.ts` passes, and failed without the `HandsFreeScreen` change. Both suites pass in full (77 tests, `--workers=1`), and `npm run typecheck` passes. The `edited` key was added to all four `report-copy.ts` catalogs, so the label can render (slice 3 still verifies the language contract). The real-backend `assessment-conversational/lifecycle.spec.ts` was not run, because it needs `SCREENING_CI_MANIFEST` and `E2E_MAIL_SINK`. Done when Playwright tests (in [assessment-session.spec.ts](../../frontend/tests/assessment-session.spec.ts) / [assessment-conversational/lifecycle.spec.ts](../../frontend/tests/assessment-conversational/lifecycle.spec.ts)) show that:
   - the label is absent before a correction;
   - the label is absent while the correction is pending;
   - the label is present after the projected answer carries `edited`, in both the active chat and the ended-without-summary list.
3. **Retained surfaces and languages.** Done when [legacy-accessibility.spec.ts](../../frontend/tests/legacy-accessibility.spec.ts) shows the label on a corrected retained answer, and the language-contract type check passes with the new key in all four catalogs.

## How we will know it works

In the running app (local dev or the [native integration harness](../../frontend/scripts/start-e2e.mjs)), start an English screening and answer two questions. Edit the first answer and save it. Only the first answer shows **Edited**, and it still shows the label after a page reload (restored from the owned session). Repeat in Hindi to confirm the drafted label renders. Open the same answer in two tabs, save an edit in one, then save from the other. Neither the original answer nor the conflicting entry gains a label from the stale edit. Record route, viewport, language and appearance for any screenshots per [frontend/AGENTS.md](../../frontend/AGENTS.md).

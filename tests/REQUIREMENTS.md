# Requirement-to-test map

The current, complete mapping is [Testing.md](../Testing.md#requirement-traceability).

Each retained functional requirement has a named automated test there. “Implemented test” is different from “executed and passing”: consult [verification/V4_RESULTS.md](../verification/V4_RESULTS.md) for actual results.

Removed: F1, F2, F3, F17, F18, F19, F20, F23, D5, D6, D7. Their reasons and original wording are recorded individually in [Changelog.md](../Changelog.md). They are not future placeholders or skipped acceptance tests.

Additional requirements N1–N6 cover safe import, sections, asynchronous playback, history, advanced editors and beginner examples. Human checks are in [manual/MANUAL_TESTS.md](manual/MANUAL_TESTS.md). The original requirements PDF has not been edited.

GUI1–GUI9 map the redesign acceptance criteria to concrete component/browser tests in [Testing.md](../Testing.md#gui-redesign-acceptance-and-test-coverage). [GUI_REGRESSION.md](manual/GUI_REGRESSION.md) is the final human checklist; the previously reported baseline review is not evidence that this revision passed it.

GUI-R01–R15 acceptance decisions are in [GUI_REFINEMENT.md](../docs/GUI_REFINEMENT.md), with concrete coverage in [Testing.md](../Testing.md). R14 (High) requires actual synchronized seeking and R15 (High) requires default-on playback following with independent inspection. Their full human procedure is [PLAYBACK_TRANSPORT.md](manual/PLAYBACK_TRANSPORT.md); these additions do not remove the original musical requirements.

GUI-R16-R24 are defined in [GUI_V4.md](../docs/GUI_V4.md), mapped in [Testing.md](../Testing.md#v4-acceptance-and-test-coverage), and extended by [V4_REGRESSION.md](manual/V4_REGRESSION.md). R19 uses the approved read-only chord preview and one active source. Current executed total: 345 tests; human results remain pending.

GUI-R25 maps to the transport component, model and real-engine browser checks in [Testing.md](../Testing.md#gui-r25--single-playback-and-repeat). [verification/R25_RESULTS.md](../verification/R25_RESULTS.md) records execution results.

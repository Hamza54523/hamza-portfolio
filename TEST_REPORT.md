# Signal Studio preview verification — December 28, 2026

Production build: passed (TypeScript, Vite, content and asset validation, route generation).

Browser tests: 10 passed, 0 failed. Tests cover public navigation, draft persistence and isolation, editor CRUD/uploads/export/import, URL validation, mobile, optional advanced editor, light/dark preference persistence, hidden projects, contextual portfolio guide, reduced motion and the optional language-model adapter.

The on-device model adapter was exercised using a mocked Prompt API; a real model was not downloaded or invoked in the review environment. Actual on-device availability depends on the visitor’s browser, device and configuration. The default local guide was exercised with actual portfolio content. No hosted model backend or external API key is configured.

No changes have been pushed or deployed; the prior public version remains live.

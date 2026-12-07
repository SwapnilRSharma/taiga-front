# Plan — web-83237baa

<!-- factory:plan v=1 -->

## Design

The confirmation dialog content is injected by the $tgConfirm service (ConfirmService.ask/askDelete). It currently uses jQuery `.text()` to set the `.message` node, which escapes any HTML in the translated string. The specific message used when removing an epic relationship (key `LIGHTBOX.REMOVE_RELATIONSHIP_WITH_EPIC.MESSAGE`) contains `<strong>{{epicSubject}}</strong>`, so the tag appears literally.

Change only the message field to render trusted HTML while keeping title and subtitle as plain text. Update ConfirmService.ask and ConfirmService.askDelete to set `.message` via `.html(message)` and keep `.title`/`.subtitle` via `.text(...)`. This enables intended inline markup in translations (e.g., `<strong>`) without broadening the attack surface for user-provided values in title/subtitle. The app already configures `$translateProvider.useSanitizeValueStrategy('escapeParameters')`, so interpolated parameters like `{{epicSubject}}` are escaped before insertion, mitigating XSS while allowing static tags from translations to render.

This is a tight, localized change that aligns with existing patterns in `$tgConfirm.success`/`loader` which already use `.html` for their message/title fields when appropriate. No template changes are required.

## Tasks

- [ ] `t1` Verify current confirm/message handling and translation
  - intent: Locate ConfirmService.ask/askDelete usage of `.text()` for `.message` and confirm the translation key includes `<strong>{{epicSubject}}</strong>` for the epic unlink dialog.
  - files: `app/coffee/modules/common/confirm.coffee`, `app/locales/taiga/locale-en.json`, `app/modules/epics/related-userstories/related-userstory-row/related-userstory-row.controller.coffee`
  - acceptance: Confirm `.message` is set via `.text(...)` and the removal message contains `<strong>` around the epic subject.
- [ ] `t2` Render translated message as HTML safely
  - intent: Change ConfirmService.ask and ConfirmService.askDelete to set `.message` with `.html(message)` while keeping `.title` and `.subtitle` with `.text(...)` to preserve safety.
  - files: `app/coffee/modules/common/confirm.coffee`
  - acceptance: The “Remove epic relationship” dialog renders the epic name in bold (via `<strong>`) instead of showing raw tags.
- [ ] `t3` Add unit test for confirm message HTML rendering
  - intent: Add a spec that calls `$tgConfirm.ask` with a message containing `<strong>` and verifies the dialog contains a `<strong>` element in `.message`, and that `.subtitle` does not interpret HTML.
  - files: `app/modules/common/confirm.service.spec.coffee`
  - acceptance: The new unit test passes and asserts `.message` renders HTML while `.subtitle` remains plain text.
- [ ] `t4` Playwright E2E: epic unlink confirmation renders bold name
  - intent: Add Playwright setup if missing and write a test that opens a project with an epic and related user story, triggers “Remove epic relationship”, and asserts `.lightbox-generic-ask .message strong` contains the epic subject and that the literal string `<strong>` is not visible.
  - files: `playwright.config.ts`, `e2e/playwright/epic-unlink-confirm.spec.ts`
  - acceptance: The E2E test passes against the dev server and verifies bold rendering of the epic subject in the confirmation dialog.
- [ ] `t5` Manual smoke on other confirms
  - intent: Manually spot-check one or two other confirmation dialogs to ensure messages still render and titles/subtitles remain unaffected.
  - acceptance: Other confirm dialogs work as before; no titles/subtitles render HTML.

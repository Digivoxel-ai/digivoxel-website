# Privacy and consent approval draft

**Status: DRAFT - not reviewed or approved by a legal/privacy owner.** This is an engineering description of what the site does and a proposed wording for optional tools. It is not legal advice and must not be published as approved policy without review.

## 1. What the current (inactive) build actually does

- No analytics, session replay, advertising, social pixels or third-party embeds are active.
- The only browser storage is the visitor's cookie choice under `dv-cookie-preferences` in `localStorage`. It contains a schema marker, consent version, timestamp and two booleans (analytics, replay). It never contains an identifier, and it expires after 180 days or when the consent version changes.
- The hosting provider records ordinary server logs (IP, browser, requested pages) for security and operation.
- The enquiry form sends the visitor's name, email, optional phone, optional website/social link, optional service and message to `contact.php` on the same origin. The endpoint rate-limits by a **hashed** IP kept for at most one hour in a private temporary file, and emails the enquiry to the company inbox. No form content is logged by the application, sent to analytics, or placed in a URL.
- Submitting the form is **not** marketing consent; it is necessary handling to answer the enquiry.
- The Privacy page describes this state accurately. Terms & Conditions are separate.

## 2. Proposed wording IF optional tools are later approved

The following categories match the implemented consent model. Vendor names must not be enabled until accounts are company-owned and the container is reviewed.

> **Optional analytics.** If you agree, we use Google Analytics 4 (through Google Tag Manager) to understand which pages and actions are useful. It may process device/browser information, a shortened/approximate location derived by the vendor, pages viewed and categorical interaction events. We do not send your name, email, phone, message, lead ID, raw URL query strings or referrers to analytics. Advertising features and Google signals are disabled.
>
> **Optional session replay.** If you separately agree, Microsoft Clarity may record an anonymised session (clicks, scrolling, layout) with form fields and sensitive areas masked. Replay is never enabled by analytics consent alone. Advertising is not enabled.
>
> **Your choice.** Necessary storage remembers your choice. Analytics and replay are off by default. You can accept all optional tools, reject them, or choose each category in the preferences dialog. You can withdraw at any time from the footer; we then deny consent, clear known first-party analytics cookies and reload the page to unload the tools. Some data already sent cannot be recalled by the website; contact us for deletion requests.

## 3. Open questions for the legal/privacy owner

1. **Controller identity:** exact legal entity, registered address and privacy contact. The site currently uses the trade/legal names in `business.json` ("Anaganaga DigiVoxel") and the public email `anaganagadigivoxel@gmail.com`. These must be confirmed.
2. **Lawful basis** for the enquiry form and for optional analytics/replay under India's DPDP Act 2023 and any other applicable regimes.
3. **Retention:** how long enquiries, email copies, backups and any future CRM records are kept; how deletion requests are fulfilled and evidenced.
4. **Cookie/preference duration:** the code currently uses 180 days - confirm or change it (and the consent version if changed).
5. **Replay:** whether session replay is acceptable at all; if yes, required masking, excluded pages, retention and vendor settings. The site masks the form and does not capture legal/404 pages, but the vendor configuration must be verified on real recordings.
6. **Vendors/processors and transfers:** GA4/GTM/Clarity terms, data locations, subprocessors and any cross-border transfer disclosure.
7. **Server logs and rate-limit files:** host retention and whether they contain personal data under the applicable definition.
8. **Mail:** which company mailbox receives enquiries, who has access, and whether an auto-reply or retention rule is needed. `no-reply@digivoxel.in` is a proposed sender, not a confirmed mailbox.
9. **Rights/contact route:** a monitored privacy email and response process.
10. **Marketing:** no newsletter or marketing consent exists today; if added, it needs a separate opt-in.

## 4. Technical guarantees and limits (verified in code/tests)

- Consent defaults are queued before any optional script; ads are denied even after "Accept all".
- Nothing is replayed from before consent; query-bearing and legal/404 URLs are excluded from measurement.
- The preference record contains no tracking identifier (offline test).
- Withdrawal denies consent, clears known first-party analytics cookies and reloads (implementation); JavaScript cannot undo requests already sent or vendor-controlled cookies.
- No external script is loaded in the normal build (Chrome network test).

## 5. Approval checklist

- [ ] Legal entity/controller and privacy contact confirmed
- [ ] Privacy page and Terms reviewed by an authorised owner
- [ ] Retention and deletion process agreed
- [ ] Analytics purpose approved (or remain disabled)
- [ ] Replay approved or rejected; if approved, masking and vendor settings verified
- [ ] Enquiry mailbox, sender authorisation and access owners confirmed
- [ ] `consentVersion` set and `privacyApproved`/`clarityPrivacyReviewed` flags only then enabled

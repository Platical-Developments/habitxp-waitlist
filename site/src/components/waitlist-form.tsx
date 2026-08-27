import { useEffect, useRef } from 'react';

/**
 * The MailerLite embed, carried across from the previous page byte for byte.
 *
 * ## Why this is not written as JSX
 *
 * MailerLite's `webforms.min.js` finds this form by class name, and then owns
 * it: it intercepts submission, validates the field, swaps the form out for the
 * success message, and calls a global function when it is done. React and a
 * third-party script both believing they own the same DOM subtree is a classic
 * way to produce a form that works in development and silently stops working
 * once something above it re-renders.
 *
 * `dangerouslySetInnerHTML` is the fix rather than a shortcut. It makes the
 * subtree opaque to React: the markup is injected once and reconciliation never
 * walks inside it again, so MailerLite is the only thing mutating it. The
 * dependency array is empty for the same reason.
 *
 * These four class names are load-bearing and break *silently* if renamed:
 *   ml-subscribe-form-44831312, row-form, row-success, ml-block-form
 *
 * The mascot inside `.row-success` is Bud — the app's default character
 * (`DEFAULT_CHARACTER` in HabitXP's `src/character/options.ts`), hand-flattened
 * from `src/character/Mascot.tsx` into static markup at the "cheer" pose,
 * level 1 (no earned gear). It has to be raw SVG rather than an imported React
 * component for the same reason the rest of this block is raw HTML: it lives
 * inside the subtree MailerLite owns, not one React ever re-renders.
 *
 * The double opt-in is the UK GDPR consent record, so it stays. So does the
 * promise line: MailerLite's confirmation email is a locked default that sets no
 * expectation about frequency, so the promise has to be made here, at the moment
 * somebody is deciding whether to hand over an address.
 */

const FORM_HTML = `
<div id="mlb2-44831312" class="ml-form-embedContainer ml-subscribe-form ml-subscribe-form-44831312">
  <div class="ml-form-embedWrapper embedForm">
    <div class="ml-form-embedBody ml-form-embedBodyDefault row-form">
      <form class="ml-block-form"
            action="https://assets.mailerlite.com/jsonp/2574390/forms/195775750310200809/subscribe"
            data-code="" method="post" target="_blank">
        <div class="ml-form-formContent">
          <div class="ml-form-fieldRow ml-last-item">
            <div class="ml-field-group ml-field-email ml-validate-email ml-validate-required">
              <label class="ml-sr-only" for="ml-email">Your email address</label>
              <input id="ml-email" type="email" name="fields[email]" class="form-control"
                     data-inputmask="" placeholder="Your email address"
                     autocomplete="email" aria-required="true" required>
            </div>
          </div>
        </div>
        <input type="hidden" name="ml-submit" value="1">
        <div class="ml-form-embedSubmit">
          <button type="submit" class="primary">Join the waitlist</button>
          <button disabled="disabled" style="display:none;" type="button" class="loading">
            <span class="ml-form-embedSubmitLoad"></span>
            <span class="ml-sr-only">Sending&hellip;</span>
          </button>
        </div>
        <input type="hidden" name="anticsrf" value="true">
      </form>
      <p class="ml-promise">
        One email, when it launches. Nothing else, and your address goes to
        nobody. Unsubscribe in a tap.
      </p>
    </div>

    <div class="ml-form-successBody row-success" style="display:none" role="status" tabindex="-1">
      <svg class="ml-form-successMascot" viewBox="-8 -14 116 139" width="56" height="67" aria-hidden="true" focusable="false">
        <rect x="38" y="98" width="9" height="14" rx="4.5" fill="#DDB295"/>
        <rect x="53" y="98" width="9" height="14" rx="4.5" fill="#DDB295"/>
        <rect x="35" y="107" width="14" height="7" rx="3.5" fill="#2F5691"/>
        <rect x="51" y="107" width="14" height="7" rx="3.5" fill="#2F5691"/>
        <rect x="31" y="66" width="38" height="38" rx="14" fill="#3E6FB8"/>
        <g transform="rotate(-38 33 76)">
          <rect x="26" y="72" width="9" height="22" rx="4.5" fill="#3E6FB8"/>
          <circle cx="30.5" cy="94" r="5" fill="#F2D0B5"/>
        </g>
        <g transform="rotate(38 67 76)">
          <rect x="65" y="72" width="9" height="22" rx="4.5" fill="#3E6FB8"/>
          <circle cx="69.5" cy="94" r="5" fill="#F2D0B5"/>
        </g>
        <rect x="44" y="62" width="12" height="10" rx="5" fill="#DDB295"/>
        <circle cx="50" cy="44" r="25" fill="#F2D0B5"/>
        <circle cx="25" cy="47" r="5" fill="#DDB295"/>
        <circle cx="75" cy="47" r="5" fill="#DDB295"/>
        <ellipse cx="33" cy="53" rx="5" ry="3.2" fill="#DDB295" opacity="0.55"/>
        <ellipse cx="67" cy="53" rx="5" ry="3.2" fill="#DDB295" opacity="0.55"/>
        <g stroke="#241F3A" stroke-width="3" stroke-linecap="round" fill="none">
          <path d="M35 47 Q40 41 45 47"/>
          <path d="M55 47 Q60 41 65 47"/>
        </g>
        <path d="M42 55 Q50 63 58 55 Q50 59 42 55 Z" fill="#241F3A"/>
        <path d="M25 44 A25 25 0 0 1 75 44 Q68 32 50 35 Q34 32 25 44 Z" fill="#2A2440"/>
        <path d="M40 67 L50 78 L60 67 Z" fill="#9EFFE0"/>
      </svg>
      <div class="ml-form-successContent">
        <h4>Almost there</h4>
        <p>Check your email and click the link to confirm your place on the waitlist.</p>
      </div>
    </div>

    <!--
      Shown only when the embed cannot be reached. Not one of MailerLite's
      classes and never touched by its script, which does not know this element
      exists — so it cannot be swapped, hidden or renamed from the outside the
      way row-form and row-success are.

      Deliberately worded for both readings. The page cannot tell a submission
      that failed from one that quietly succeeded, and asserting either would be
      a guess. What it can do is name the likely cause and offer a route that
      does not depend on the thing that just did not answer.
    -->
    <div class="ml-form-fallback" role="alert" tabindex="-1" hidden>
      <h4>Not sure that went through</h4>
      <p>
        The signup form did not answer &mdash; an ad blocker or a patchy connection
        is the usual reason. If no confirmation email arrives in the next few
        minutes, write to
        <a href="mailto:habitxp.information@gmail.com?subject=Waitlist">habitxp.information@gmail.com</a>
        and you will be added by hand.
      </p>
    </div>
  </div>
</div>
`;

declare global {
  interface Window {
    ml_webform_success_44831312?: () => void;
  }
}

/**
 * How long a submission may hang before the page stops waiting for it.
 *
 * Long enough that a slow phone on bad signal still lands inside it, short
 * enough that nobody stares at a spinner wondering whether to hit the button a
 * second time. The failure this catches is the quiet one: MailerLite's script
 * loaded, took the submission, and then never called back — a dropped request
 * mid-flight, an endpoint that answered with something the bundle could not
 * parse. Nothing throws, so nothing else in this file would ever notice.
 */
const SUBMIT_TIMEOUT_MS = 12_000;

export function WaitlistForm() {
  const mounted = useRef(false);

  useEffect(() => {
    // React 19 runs effects twice in development. Loading the vendor script
    // twice registers its handlers twice, which submits the form twice.
    //
    // Note there is deliberately no cleanup returned below. The guard above
    // makes this body run exactly once for the life of the page, so a cleanup
    // that removed the submit listener would run between the two development
    // invocations and leave the second pass with a dead form.
    if (mounted.current) return;
    mounted.current = true;

    const root = document.querySelector('.ml-subscribe-form-44831312');
    const find = (selector: string) => root?.querySelector<HTMLElement>(selector) ?? null;

    /**
     * Three outcomes race here — success, a script that never arrived, and a
     * submission that hangs — and whichever lands first silences the others.
     * Without this the timeout would still fire twelve seconds after a
     * confirmation the subscriber is already reading.
     */
    let settled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const succeed = () => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);

      const form = find('.row-form');
      const success = find('.row-success');

      /* Plain DOM rather than jQuery, and that is the actual repair here. This
         callback used to open with `if (!$) return`, so any circumstance that
         left MailerLite's bundled jQuery undefined — a partial load, a blocker
         that catches one request and not its sibling — swallowed the
         confirmation entirely. The address was subscribed and the page said
         nothing, which is the single outcome most likely to make somebody
         submit again or conclude the thing is broken and leave. */
      if (form) form.style.display = 'none';
      if (success) {
        success.style.display = '';
        /* The element that had focus — the submit button — is inside the form
           that just became display:none, so focus collapses to the top of the
           document and a keyboard or screen-reader user is returned to the page
           header with no indication anything worked. Moving the caret into the
           message means the next Tab continues from where they actually are. */
        success.focus();
      }
    };

    const strand = () => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      const fallback = find('.ml-form-fallback');
      if (fallback) {
        fallback.removeAttribute('hidden');
        // role="alert" announces the text, but only moving focus puts a
        // keyboard user next to the mailto link that is the whole point of it.
        fallback.focus();
      }
    };

    window.ml_webform_success_44831312 = succeed;

    /**
     * Whether the vendor bundle failed outright. Recorded rather than acted on:
     * a page that greets somebody with a warning before they have typed
     * anything reads as broken, so this stays silent until the moment it
     * actually costs them something, which is the submit.
     */
    let scriptFailed = false;

    const s = document.createElement('script');
    s.src = 'https://groot.mailerlite.com/js/w/webforms.min.js?v83147fa8ce2d95cb73ece7f28b469519';
    s.async = true;
    s.onerror = () => {
      scriptFailed = true;
    };
    document.body.appendChild(s);

    find('.ml-block-form')?.addEventListener('submit', (event) => {
      /* Nothing is going to intercept this one. The form carries a real action
         and target="_blank" as MailerLite ships it, so letting it through opens
         a new tab onto a JSONP endpoint — a response that is JavaScript, not a
         page, and renders as either raw text or a download. Whatever happened
         to the address, that is the last thing the person sees. */
      if (scriptFailed) {
        event.preventDefault();
        strand();
        return;
      }

      /* The script is present and has taken the submission. From here the only
         evidence of failure is silence, so time it. */
      timer = setTimeout(strand, SUBMIT_TIMEOUT_MS);
    });

    /* MailerLite's own impression ping, fire-and-forget by design. Left
       unhandled, a rejection prints an uncaught error to the console — and
       rejection is the normal case behind a content blocker or on a dropped
       mobile connection, both routine for a page whose traffic arrives from a
       phone. Nothing to report, so nothing is reported. */
    fetch(
      'https://assets.mailerlite.com/jsonp/2574390/forms/195775750310200809/takel',
    ).catch(() => {});
  }, []);

  return <div dangerouslySetInnerHTML={{ __html: FORM_HTML }} />;
}

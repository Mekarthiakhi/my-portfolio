# Portfolio interactive demos (isolated, sample data only)

These files rebuild the browser-only demo versions shown in the two portfolio cards.
They preserve key parts of the original interfaces, but are not live backend services.
No private user data, real login, application submission, employer communication,
or real messaging service is connected.

- AutoApply source: adapted from main commit 238a0dd6afe445f5dd3d6ec2ff5b375b18dabed4.
- Chat source: adapted from main commit adf99bdf494412868fafb7fc4f2c94dad92271ed.

For each source archive, unpack it in its own directory, run `npm ci`, `npm run build`,
then `python3 bundle.py`. Copy the generated standalone HTML into the matching
`public/demos/autoapply/index.html` or `public/demos/chat/index.html` path respectively.
For AutoApply the packed output is `ready/demos/autoapply/index.html`; for Chat it is
`chat-portfolio-demo.html`. Build the portfolio with `npm run build`.

The demo frames omit allow-same-origin, allow-forms, and all camera, microphone,
geolocation, or payment permissions. The HTML carries a hash-based CSP; the hosting
header sets connect-src and form-action to none. No production credentials or app
data should be added to the demo source.

Builds were verified separately and within the portfolio. Actual preview iframe
interaction and mobile viewport tests must be completed before a production merge.

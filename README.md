# svg-choreo

`svg-choreo` is a small, framework-free engine for giving an inline, layer-named SVG a short, deliberate performance: arrive, settle, wave, react to a click, or follow a pointer.

It is designed for product mascots and expressive interface icons. It does not impose a character or a visual style. The SVG and its named layers remain yours; the choreography is plain data outside the component.

## Why

A mascot should support the interface, not turn into a cartoon. `svg-choreo` makes small, purposeful movement easy to define and reuse, while respecting the user’s `prefers-reduced-motion` setting.

## Install

```bash
npm install svg-choreo @svgdotjs/svg.js
```

The library works directly with the DOM and does not require a framework. SVG.js is an optional peer dependency: use it when you already use it to create or load your SVG; `svg-choreo` also accepts an ordinary inline `<svg>`.

## Prepare the SVG

The SVG must be inline, not used with `<img>`, because its layers need to be reachable from the DOM. Give the parts that can move stable `id` attributes:

```xml
<svg id="mascot" viewBox="0 0 320 320">
  <g id="character"><g id="head">…</g><g id="wing">…</g><g id="pupil-left">…</g><g id="pupil-right">…</g></g>
</svg>
```

## Use it

```js
import { SvgChoreo } from 'svg-choreo';
const mascot = new SvgChoreo(document.querySelector('#mascot'));

mascot.choreography.set('arrival', {
  tracks: [
    { target: 'character', actions: [
      { type: 'move', x: -160, y: -12, rotate: -8, duration: 0 },
      { type: 'move', x: 0, y: 0, rotate: 0, duration: 900 },
      { type: 'move', x: 0, y: 4, rotate: 2, duration: 170 },
      { type: 'move', x: 0, y: 0, rotate: 0, duration: 220 }
    ] },
    { target: 'wing', at: 40, actions: [{ type: 'flap', times: 4, angle: -22, duration: 115 }] }
  ]
});
await mascot.play('arrival');
```

Built-in actions: `move`, `flap`, `pulse`, `set`, and `wait`. Every action accepts `duration`, `delay`, and `easing`. Tracks can start together with `at`.

## Pointer following

```js
const stopFollowing = mascot.followPointer('pupil-left', { x: 3, y: 2 });
// Later, when the view goes away:
stopFollowing();
```

## Principles

- Define a choreography beside the product screen, not inside the engine.
- Name layers semantically: `wing`, `head`, `pupil-left`, never generated path IDs.
- Use movement as feedback: arrival, help, success, error, or a single greeting.
- Keep stillness as the default.
- Reduced-motion users receive the final state without an animation.

## Demo

[`demo/`](demo/) contains a BitBot character demo. It is an example asset only; the package API has no BitBot dependency.

## Contributing

`svg-choreo` is released as a small public utility, with no product or service
behind it. Contributions are especially welcome in four areas: browser
compatibility, accessible motion, small reproducible examples, and new actions
that keep choreography declarative and independent of a particular character.

Please open an issue before a larger change. A useful report includes a minimal
inline SVG, the layer IDs it uses, the desired final state, and the browser and
operating system where it was tested. Do not include proprietary artwork unless
you have permission to publish it.

The engine should remain framework-free, preserve `prefers-reduced-motion`, and
keep product-specific choreography outside the package.

## Security and community

Please report security-sensitive problems privately through GitHub rather than
including exploit details in a public issue. Discussions must remain respectful;
harassment, discrimination, personal data and unrelated promotion are not
welcome.

## License

MIT © Ricardo Benitez

# Droll

YEdit vendors **Droll 0.2.1**, a small JavaScript dice-notation library.

- Browser global: `droll`
- API: `droll.validate(formula)`, `droll.parse(formula)`, and `droll.roll(formula)`
- Example notation: `d6`, `2d6+1`, `3d8-2`
- No runtime dependencies
- License: MIT (see [LICENSE](./LICENSE))

## Browser usage

Load the local library before code that uses it:

```html
<script src="./libraries/dice/droll.js"></script>
<script>
  const result = droll.roll("2d6+1");

  if (result) {
    console.log(result.rolls);
    console.log(result.total);
    console.log(result.toString());
  }
</script>
```

Droll uses `Math.random()`. It is intended for ordinary game and simulation use, not security-sensitive randomness or wagering systems.

Upstream: https://github.com/thebinarypenguin/droll

# Brand assets

The images the repository's own pages use. The app's art is in `apps/ui/public/`.

| File | Size | Used for |
| --- | --- | --- |
| `readme-banner.png` | 2400 x 800 | The banner at the top of the root README. |
| `logo.png` | 256 x 256 | The raven mark on a transparent ground. |
| `social-preview.png` | 1280 x 640 | The repository's social preview, uploaded in the GitHub settings. |
| `readme-hero.png` | 1817 x 779 | The painting the banner and the social preview are built from. |

<p align="center">
  <img src="logo.png" alt="The Raid Night mark: a raven holding a lantern on a crescent moon" width="128" />
</p>

`readme-hero.png` is the source. The other three are built from it and the app's sigil, so rebuild them and do not
edit them by hand:

```sh
python3 tools/art/compose-readme-banner.py
```

## See also

- [Tools](../maintainers/tools.md)
- [Images for the CurseForge page](../addon/curseforge/images/README.md)

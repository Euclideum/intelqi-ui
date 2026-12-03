# Third-party components

IntelQI UI is proprietary (see [LICENSE](./LICENSE)). It includes the
third-party components below, which remain under their own licences. Their
notices are reproduced here as those licences require.

| Component | Licence | Where |
| --- | --- | --- |
| Portions of the component library, composables, Vite and Tailwind plugins | MIT (notice below) | `src/`, `vite/`, `tailwind/`, `vitepress/`, `icons/`, `experimental/` |
| Inter typeface | SIL Open Font License 1.1 | `src/fonts/Inter/`, `vitepress/css/fonts/` |
| IBM Carbon icons (`@carbon/icons`, drawn from the package at build time; names mapped in `tailwind/intelqi/carbonMap.js`) | Apache License 2.0 | `tailwind/intelqi/` |
| Lucide icons (`lucide-static`, for names Carbon has no icon for) | ISC | dependency |

Dependencies installed from npm (Vue, Reka UI, TipTap, ECharts and the rest
in `package.json`) are not part of this package and come with their own
licences.

## MIT notice

The portions of the library marked above are derived from software released
under the MIT License:

```
The MIT License (MIT)
Copyright © 2022 Frappe Technologies Pvt. Ltd.

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the “Software”), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED “AS IS”, WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

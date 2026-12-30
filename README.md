# MUSERec project site

[Project page](https://muse-rec.github.io/) · [Algorithm](https://github.com/muse-rec/muserec-algorithm)

GitHub Pages serves the repository root on main. There is no build step.
Preview with `python3 -m http.server 8000` and open http://localhost:8000/.

- Replace `MUSERec.pdf` with the compiled technical report after manuscript changes.
- Keep names, affiliations and citation in `index.html` aligned with the report.
- Update the charts in `site.js` from the main ranking and separate Video decoding tables. Check PDF page anchors after repagination.
- Brand assets come from the [Huawei](https://www.huawei.com/en/) and [PolyU](https://www.polyu.edu.hk/) institutional websites. The example scenes are local SVG illustrations. Recorded target ranks in the MIND section come from Figure 1c.

## Interactive walkthrough

The three synthetic sessions in `walkthrough.js` use invented histories, item names and scores. They are separate from the empirical case studies. Each item has a UID logit and a SID sequence log probability. The two heads independently select their top three. Each unique proposal enters the shared pool once. Both heads standardize their scores over this pool with the population standard deviation. The default fusion score is the mean of the two standardized scores.

Click a candidate in either list or the final ranking to follow its paths. Open **See the math** to inspect the calculation and change weights. At the slider endpoints the top three should match the corresponding retrieval list. At equal weights face cream wins in Skincare, City column in Football and the armchair in Home.

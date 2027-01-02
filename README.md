# Roby Aldave-Garza · Engineering portfolio

Open `index.html` in a browser. All fonts, images, CAD views, comparison examples, video, speech clips and PDFs are included. External links require a connection.

## GitHub Pages

Copy the contents of this folder into the publishing directory of the personal portfolio repository, keeping `index.html`, `.nojekyll` and `assets/` together. The project uses relative paths and requires no build. GitHub Pages can serve it from a user site or a project subdirectory.

## Editing

- `index.html` contains the introduction, assembly viewer, featured work and experience.
- `cardioscope.html` contains the mechanical and electrical revisions, interactive fit review, memory changes and a comparison of Python and on-device results.
- `clamp.html` contains interactive drawings of both jaws, the 5 mm concept, a hinge slider, a cutter access check and the original bench result.
- `verification.html` contains the four bench test principles and 510(k) report workflow.
- `vena.html` covers microangioscope video processing and filter evaluation.
- `expression.html` covers AI Best Expression for Photo Rescues on the HUAWEI nova 13 Series.
- `celia.html` covers on-device speech detection, embedded model weights and an interactive speech segmentation example.
- `assets/Mechanical_Design_Review.pdf` contains five A3 sheets. The website adds interactive highlights to the vector drawings in the pages.
- `style.css` and `script.js` are shared. Keep the résumé filename unchanged when replacing the PDF.

## Credits and scope

CardioScope was a University of Waterloo Group 45 capstone. The interactive assembly reconstructs selected parts from the housing STEP and nominal chestpiece and faceplate drawings. The electronics, surface finishes, screen waveform and exploded spacing are illustrative. The assembly photo, SolidWorks views, app screens and benchmark poster document the team prototype. The fit review describes proposed verification. The portfolio includes no native CAD files.

The optical clamp page shows a rendering of a 5 mm CAD concept. The clearance check uses a cylindrical gauge at 25 hinge positions. The 2× zoom result came from the original bench fixture. The drawings show nominal dimensions for design review. Before publishing, confirm you have permission to share the mechanism and drawings. When replacing an older site, remove any obsolete clamp assets as well.

Vena Medical examples distinguish the training photograph from the actual microangioscope frames. Peak signal-to-noise ratio refers to validation pairs with a known clean target.

The first design study uses source material from https://github.com/smartstetho-team/SmartStethoscope at 3706508 (MIT, see assets/cardioscope-license.txt). The early mock-up is a rendering from the two V1 STLs, with illustrative spacing and finishes. The electronics comparison shows the circuit detail of the two Altium sheets. The device comparison reads each stored verdict and score, without reproducing audio, assigning ground truth or retraining.

The verification illustrations explain general test principles. They omit proprietary setups, measurements and limits. ISO 10555-1 is linked as background only. The group photo pair was generated for this illustration. The local eye overlay is a visual example. The Celia introduction uses illustrative waveforms. Both audio clips in the speech segmentation example come from one synthetic voice recording created for this portfolio. The second clip starts later in the same recording. The example runs locally without microphone access and uses no Huawei model, recordings, internal measurements or training samples.

The site uses Inter and DM Mono. Their font licences are in the assets folder.

# Finding artwork in the walk

Standalone builders live under their medium. Room files own placement and
sometimes paint several works into a shared texture. Start with the symbol
below and follow the caller to identify every installation. A texture cell,
a physical placement and an artwork need not correspond one to one.

## [Paintings](paintings/)

- [Assembly hall](../interior/assembly.js): `endWalls` and `paintFrieze` on opposite walls.
- [Landsting](../interior/landsting.js): `wallStudy` ink panels and `wallHangings`.
- [Red room](../interior/red-hall.js): `seascapes`; [green room](../interior/snap-green.js): `decoration`.
- [Royal salons](../royal/salons.js): `pictures` and `scene` combine local studies with the Christian IX murals.
- [Great Hall](../royal/great-hall.js): `paintings` and `study` for the gallery; `plafond` for the three ceiling panels.
- [Dining suite](../royal/dining.js): `studies`, `court` and `banquet`; [library](../royal/library.js): `drawSheet`.
- [Vandrehallen](../vandrehallen/details.js): `buildFrieze` and `paintOverdoor`.
- [Thorvaldsens Museum](../city/thorvaldsens-museum.js): `buildThorvaldsensMuseum` and the procession builder.

## [Portraits](portraits/)

- [Taffelsalen](portraits/dining.js): `reader` and `fan` on the inner wall; [room](../royal/dining.js): `diningWalls`, `court` and `rider`.
- [Prime ministers](../vandrehallen/portrait-bay.js): `hangPrimeMinisterPortraits`; check [viewer](../viewer.js) as well as the wall.
- [Folketing reading room](../vandrehallen/folketing-reading-room.js): `portraits`; [Landsting reading room](../vandrehallen/landsting-reading-room.js): `buildLandstingReadingRoom`; [office](../vandrehallen/office-interior.js): `portrait`.
- [Guard room](../royal/arrival.js): `guardRoom`; [tower](../royal/tower.js): `studies` and `pianoStudies`; [hall doors](../royal/hall-doors.js): `portrait`.
- [Kongeporten](../exterior/kongeporten.js): `addDefenceMemorial` includes both a portrait and a bronze bust.

## [Prints](prints/)

- [Stair displays](../interior/stair-passage.js): `stairPassages`; [café](../interior/snap-cafe.js): `buildSnapCafe`; [constitution display](../vandrehallen/constitution.js): case and reader.

## [Sculptures](sculptures/)

- [Chamber](../chamber/hall.js): `nicheFigure` and the four allegories.
- [Foyer](../interior/vestibule.js): `sitter` in paired niches; [gallery](../vandrehallen/gallery.js): `stoneBust` in two bays.
- [Tower](../royal/tower.js): `towerCarvings`, including `effigy` and `landingBust`.
- [Slotspladsen](../city/slotspladsen.js): `buildMonument` assembles Frederik VII and horse. Christian IX in Ridebanen uses the separate [monument](sculptures/christian-ix.js) and shares horse geometry with the [herd](../ridebanen/herd.js).

## [Reliefs](reliefs/)

- [Kongeporten](../exterior/kongeporten.js): `cityRelief` and `royalArms`; [palace](../exterior/palace.js): `carveMask`; [tower](../exterior/tower.js): `royalKeystone`.
- [Chamber balconies](../chamber/side-galleries.js): `createBalconyCarving`, also used on the [dais](../chamber/dais.js).
- [Alexander suite](../royal/alexander.js): `buildAlexanderTrim`; [royal doors](../royal/abildgaard.js): `archedSurrounds`.

## [Textiles](textiles/)

- [Great Hall](../royal/great-hall.js): `courtPiers` and the broad wall hangings; [tower](../royal/tower.js): `arras` cells in `studies`.
- [Landsting](../interior/landsting.js): `floralHanging`, `galleryHanging` and `banquetCarpet`.
- [Chamber](../chamber/dais.js): `flagStandard` and `pleatedFlag`; [hall stools](../royal/hall-stools.js): `hallStools` damask.

Keep this index current when moving a builder or adding embedded work.
Track visual comparisons and missing evidence separately in private review
notes. A source link establishes where to look, not authorship or clearance.

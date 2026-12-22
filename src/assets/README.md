# Finding artwork in the walk

Standalone builders live under their medium. Room files own placement and
sometimes paint several works into a shared texture. Start with the symbol
below and follow the caller to identify every installation. A texture cell,
a physical placement and an artwork need not correspond one to one.

## [Paintings](paintings/)

- [Folketingssalen](../chamber/rear-gallery.js): `buildRearGallery` calls [`buildSkejten`](paintings/skejten.js) for the press and royal landscapes beside the rear door.
- [Fællessalen](../interior/assembly.js): `endWalls` mounts the entrance band (`paintFrieze`, −X) and the assembly scene (+X).
- [Landsting](../interior/landsting.js): `wallStudy` ink panels and `wallHangings`.
- [Red room](../interior/red-hall.js): `seascapes`; [green room](../interior/snap-green.js): `decoration`.
- [Royal salons](../royal/salons.js): `pictures` and `scene` combine local studies with the Christian IX murals.
- [Great Hall](../royal/great-hall.js): `paintings` and `study` for the gallery; `plafond` for the three ceiling panels.
- [Dining suite](../royal/dining.js): `studies`, `court` and `banquet`; [library](../royal/library.js): `drawSheet`.
- [Vandrehallen](../vandrehallen/details.js): `buildFrieze` and `paintOverdoor`.
- [Thorvaldsens Museum](../city/thorvaldsens-museum.js): `buildThorvaldsensMuseum` calls `buildSideGalleries` and `buildRearFacade`. Follow `paintElevation` for `frieze`, `figure` and `cargo`, and [the procession](paintings/museum-procession.js) for the ten palace-side scenes drawn by `paintProcession`.
- [Fløjlsgemakket](../royal/salons.js): `velvetFrieze` repeats the painted `procession` around all four walls.

## [Portraits](portraits/)

- [Taffelsalen](../royal/dining.js): `diningWalls` hangs one `court` study and the [two portraits](portraits/dining.js) `reader` and `fan` on the inner wall. In Abildgaardsalen, `abildgaard` uses the other `court` study. In Svenske Galleri, `swedish` repeats the two `rider` studies on opposite walls.
- [Prime ministers](../vandrehallen/portrait-bay.js): `hangPrimeMinisterPortraits`; check [viewer](../viewer.js) as well as the wall.
- [Folketing reading room](../vandrehallen/folketing-reading-room.js): `portraits`; [Landsting reading room](../vandrehallen/landsting-reading-room.js): `buildLandstingReadingRoom`; [office](../vandrehallen/office-interior.js): `portrait`.
- [Guard room](../royal/arrival.js): `guardRoom`; [tower](../royal/tower.js): `studies` and `pianoStudies`; [hall doors](../royal/hall-doors.js): `portrait`.
- [Kongeporten](../exterior/kongeporten.js): `addDefenceMemorial` calls `portrait` three times, each with a `bronzeBust`.
- [Marmorbroen](../city/marmorbroen.js): `buildPier` places a `portrait` medallion at each end of both balustrades.

## [Prints](prints/)

- [Stair displays](../interior/stair-passage.js): `stairPassages`; [café](../interior/snap-cafe.js): `buildSnapCafe`; [constitution display](../vandrehallen/constitution.js): case and reader.

## [Sculptures](sculptures/)

- [Chamber](../chamber/hall.js): `nicheFigure` and the four allegories.
- [Foyer](../interior/vestibule.js): `sitter` in paired niches; [gallery](../vandrehallen/gallery.js): `stoneBust` in two bays.
- [Tower](../royal/tower.js): `effigy` and `landingBust` use [the tower carvings](reliefs/state-relief.js) from `towerCarvings`.
- [Slotspladsen](../city/slotspladsen.js): `buildMonument` assembles Frederik VII and horse. Christian IX in Ridebanen uses the separate [monument](sculptures/christian-ix.js) and shares horse geometry with the [herd](../ridebanen/herd.js).
- [Kongeporten](../exterior/kongeporten.js): `bronzeBust` in the defence memorial.
- [Prins Jørgens Gård](../city/west-court.js): `buildWestCourt` places four [court bronzes](sculptures/court-bronzes.js) through `buildCourtBronzes`.
- [Thorvaldsens Museum](../city/thorvaldsens-museum.js): `buildQuadriga` above the front hall.
- [Ridebanen gate pavilions](../ridebanen/pavilions.js): `pavilionSculpture` builds three `tableau` variants. `crown` mounts a group on each face of both gates and a standard on the east gate.
- [Guard room](../royal/arrival.js): `guardBays` places three pairs of carved figures using [`guardCarvings`](sculptures/guard-carving.js).
- [Christian 9.s Gemak](../royal/salons.js): `christian` places six busts along the east, south and north walls. `marbleBust` uses [the salon carvings](reliefs/state-relief.js) from `salonCarvings`.

## [Reliefs](reliefs/)

- [Kongeporten](../exterior/kongeporten.js): `cityRelief` and `royalArms`; [palace](../exterior/palace.js): `carveMask`; [tower](../exterior/tower.js): `royalKeystone`.
- [Chamber balconies](../chamber/side-galleries.js): `createBalconyCarving`, also used on the [dais](../chamber/dais.js).
- [Alexander suite](../royal/alexander.js): `buildAlexanderTrim`; [royal doors](../royal/abildgaard.js): `archedSurrounds`.
- [Christian 9.s Gemak](../royal/salons.js): `overdoor` places the [carved pediment](reliefs/state-relief.js) from `salonCarvings` above the east and west doors.
- [Royal shell](../royal/shell.js): `portal` calls [`openDoors`](../royal/open-doors.js). Both faces of each leaf carry relief. `kitePanels` decorates three pairs in Fløjlsgemakket; `fields` decorates one pair each in Tronsalen, Tårnsalen, Galleriet ved Kongetrappen, Abildgaardsalen and Bogforværelset.
- [Taffelsalen](../royal/dining.js): `relief` frames the `filigree` study in five panels between windows in `windowPanels` and two on the inner wall in `diningWalls`.
- [Ridebanen gate pavilions](../ridebanen/pavilions.js): `carveCipher` in the sculptural groups.
- [Marmorbroen](../city/marmorbroen.js): `portrait` on the piers and `railLight` with `carveQuadrant` on the straight and curved rails. In the same file, `buildMuseumCartouche` marks the Nationalmuseet entrance.

## [Textiles](textiles/)

- [Great Hall](../royal/great-hall.js): `courtPiers` and the broad wall hangings; [tower](../royal/tower.js): `arras` cells in `studies`.
- [Landsting](../interior/landsting.js): `floralHanging`, `galleryHanging` and `banquetCarpet`.
- [Chamber](../chamber/dais.js): `flagStandard` and `pleatedFlag`; [hall stools](../royal/hall-stools.js): `hallStools` damask.
- [Fløjlsgemakket](../royal/salons.js): `velvet` uses `brocade` on the north, east and west walls. `stool` places eight upholstered [stools](../royal/salon-seats.js) built by `velvetStool`.
- [Christian 9.s Gemak](../royal/salons.js): `pictures` uses [`christianRug`](textiles/christian-rug.js) for the floor covering.
- [Royal arrival](../royal/arrival.js): `stairWell` displays `wallHanging`; `standard` mounts the banner from [`kingBanner`](textiles/king-banner.js).

## Architectural ornament

- [Palace](../exterior/palace.js): `terrace` and `frontDormers` place `urn` along the rails and parapet.
- [Børsen](../city/borsen.js): `dormer` and `end` use `steps` for the gables; `lantern` builds the fluted spire.

Keep this index current when moving a builder or adding embedded work.
Track visual comparisons and missing evidence separately in private review
notes. A source link establishes where to look, not authorship or clearance.

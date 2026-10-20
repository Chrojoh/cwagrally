# CARO Novice diagram prototype

Select CARO / Novice, generate or load a course, then choose **CARO diagram (prototype)** above the map. Use **Show sign thumbnails** to return. Both PDF export buttons use the selected view; JSON saves the mapView preference. Other levels and organizations retain thumbnails.

The view uses original code-drawn symbols, not copied PowerPoint artwork: halt octagons, front dots, turn arcs, pace arrows, sidestep marks and cone patterns. The station list identifies the precise exercise. The existing numbering convention is retained: S, numbered exercises, F.

The derived presentation model separates sign, entry, exit and cone coordinates without mutating saved route nodes. Cone spacing and the illustrative sign-to-first-cone offset are 5 feet. Cone orientation is currently inferred from approach; it is not an editable, approved placement. Spiral paths and step lengths are schematic. Spiral route connectors now enter the illustrated spiral and continue from its endpoint. Other route connectors still join saved anchors, rather than modelling every movement performed within exercises.

This is a visual prototype, not a completed physical layout solver or an official CARO template. It warns when derived cone points leave the ring or lie close to other anchors. It does not automatically relocate equipment, establish a five-foot handler corridor, or validate every exercise exit clearance. The PDF carries the prototype notice. Review a sample with CARO before using diagrams for trial setup.

Validation: all 32 Novice sign render branches, cone spacing, immutable inputs and organization/level scope have focused tests. Existing legacy and CARO mandatory-rule tests pass.

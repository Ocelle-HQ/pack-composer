# Quickstart: check it against a real Charter

Needs Java 25 and Charter `service-v0.1.0-rc.10`.

1. Start Charter on an empty root, with registration and the https source on:

   ```bash
   CHARTER_TOKEN="$(cat charter.token)" java -jar spec-kitty-charter-service-0.1.0-rc.10.jar \
     --configRootLocation="$PWD/charter" --server.port=18080 \
     --charter.registration.enabled=true \
     --charter.pack-sources.https.enabled=true \
     --charter.pack-sources.https.allowed-hosts=github.com,release-assets.githubusercontent.com
   ```

2. Start the host with `OPEN_PACKS_RELEASE=v0.4.0`. Charter rc.10 refuses the `foundation` of v0.5.0 and v0.6.0.
3. **Whole run**: press "Register with 5 others…" on `event-driven`, agree. Six packs read `succeeded`; the offering lists them.
4. **Refused at once**: empty root, `OPEN_PACKS_RELEASE=v0.6.0`, the same. It stops at `foundation` with `validation_failed`; nothing is held.
5. **Changed meanwhile**: empty root, v0.4.0. Agree, and register `architecture` by `curl` while the first ones run. The run stops there with `412`; the pack is the other one's.
6. **Held but not fitting**: hold `foundation` 4.0.0, use v0.6.0, press `testing`. The list shows 4.0.0 beside `==5.1.0`; nothing is missing but `testing` itself, so Charter is asked for it alone and refuses with `pack_dependency_out_of_range`.
7. **Own pack**: upload a small pack that depends on `testing` and on an id you make up. One is named, the other is "not in Open Packs v0.4.0".
8. **Charter stops**: stop Charter during a run. The pack in hand reads "no answer"; the rest "not sent".

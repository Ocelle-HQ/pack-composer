# Quickstart: see it with both Charters

## Start them

Each Charter needs Java 25, an empty folder of its own, the packs, and a port of its own. Check every download against the checksums of its release.

| | Charter 0.2.0 | Charter 0.2.0-rc.10 |
|---|---|---|
| Service | release `v0.2.0`, `spec-kitty-charter-service-0.2.0.jar` | release `service-v0.1.0-rc.10`, `spec-kitty-charter-service-0.1.0-rc.10.jar` |
| Packs | Open Packs `v0.6.0` | Open Packs `v0.4.0` |
| Port here | 18080 | 18081 |

1. Unpack each pack's archive into `charter/packs/` in the folder, as Charter's guide "Run the service" says.
2. Start the service in that folder: `CHARTER_TOKEN="$(cat charter.token)" java -jar <the jar> --configRootLocation="$PWD/charter" --server.port=<port> --charter.registration.enabled=true`.
3. Build the web UI once, and start a host for each: `CHARTER_URL=http://127.0.0.1:<port> CHARTER_TOKEN_FILE=charter.token PACK_COMPOSER_PORT=<another port> node host/src/main.mjs`.
4. To see what a person without `offering:read` sees, give the service a second token with `activation:read` alone (`CHARTER_SCOPED_TOKENS`, a line of `<name> sha256:<digest of the token> activation:read`) and start one more host with it.

## Look

1. The connection page: with 0.2.0 "as this interface expects", with rc.10 "this interface was written for 0.2.0".
2. Create an activation on `general-purpose`, apply the preset `minimal` and open it. Choose the kind `directive`: every name is a link, and each opens a page with its state, its reason and its text. Choose `anti_pattern`: plain text.
3. Open the mission type `software-dev`, there and in the pack `foundation`: its steps are laid out.
4. Change the address to a directive that does not exist: "Artifact not found", with its name.
5. With the token without `offering:read`: the directive's standing is shown, and Charter's refusal for its text.

Tests: `npm test -- --watch=false` in `web-ui`, `npm test` in `host`.

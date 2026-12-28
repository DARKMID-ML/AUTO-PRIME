vm: template-vm

## Running inside the VM

From `/workspace`, start the isolated demo API and the frontend:

    cd /workspace/autoprime-api
    DEMO_ADMIN_MOT_DE_PASSE=96cc9e3529eacb475c3a71e947ab8ba3 ./mvnw spring-boot:run -Dspring-boot.run.profiles=demo &
    cd /workspace/autoprime-web
    pnpm install --frozen-lockfile
    VITE_API_PROXY=http://127.0.0.1:8081 pnpm dev --host 0.0.0.0 &
    # ready when http://localhost:5173/ and http://localhost:8081/actuator/health both respond 200

The demo API uses its own SQLite database (`autoprime-demo.db`) and media directory (`uploads-demo`) under `autoprime-api/`; it does not use the normal site's database or uploads. The first run populates empty tables with fictitious AbcMotors vehicles, reviews, requests, and site settings. Existing demo records are preserved on later runs.

Demo admin login:

- Identifiant : `dev`
- Mot de passe : `96cc9e3529eacb475c3a71e947ab8ba3`

This credential is for the isolated local demo only; do not reuse it outside this VM.
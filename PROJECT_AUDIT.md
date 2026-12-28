# GitHub project review

Reviewed 15 public repositories under [Hamza54523](https://github.com/Hamza54523) on 2026-12-28.

## Featured projects

### [CivSync — Civic Issue Reporting](https://github.com/Hamza54523/civsync-devops)
Team-built civic issue reporting MVP for citizens, department officers and administrators. Includes issue categorization, location and photo evidence, report history, role-based access and administration. Repository also includes CI/CD, containerization, Kubernetes configuration and observability.

**Stack:** React, TypeScript, Django, PostgreSQL, Docker, Kubernetes, GitHub Actions, Prometheus, Grafana

**Verification:** Built frontend, started real Django backend with temporary SQLite test settings (not PostgreSQL/Kubernetes production), seeded demo data, verified API health, citizen login, report form with fetched categories, admin login and department configuration. Screenshots are real local application with synthetic accounts and seeded data. Ngrok public demo returned 404; map tiles could not load. Do not claim production live or sole authorship.

**Portfolio screenshot:** public/assets/civsync-admin.png.

### [Student Management System](https://github.com/Hamza54523/student-management)
React frontend for managing student records with add, edit, delete, search by name or roll number, and computed grades. Uses in-memory data for the demonstration rather than a persistent database.

**Stack:** React, JavaScript, CSS

**Verification:** Production build succeeded; ran it in Chromium, added a synthetic student and verified the fourth row and derived grade. Real screenshot.

**Portfolio screenshot:** public/assets/student-management.png.

### [FoodExpress — Food Ordering App](https://github.com/Hamza54523/food_ordering_app)
Flutter semester project with food browsing, cart and order confirmation, account authentication, and admin screens for managing food items, orders and users.

**Stack:** Flutter, Dart, Firebase Auth, Cloud Firestore, Provider

**Verification:** Source and package dependencies inspected; Flutter SDK unavailable and hosted Firebase data not accessed. Screenshots unavailable. No existing app UI screenshots were found; product photographs are assets, not application screenshots.

### [GitHub Actions CI/CD Lab](https://github.com/Hamza54523/github-actions-course)
Hands-on DevOps workflows demonstrating push and pull request triggers, manual inputs, cron scheduling, multiple runner platforms, Python version/OS matrices, PostgreSQL service testing and a custom JavaScript action.

**Stack:** GitHub Actions, YAML, Python, PostgreSQL, JavaScript

**Verification:** Repository workflow source inspected; public successful workflow run is linked. Custom action is in https://github.com/Hamza54523/hello-javascript-action. Do not claim certification or operational deployment. Additionally executed bundled companion action locally with synthetic input and GitHub environment variables; greeting and time output were observed. Public GitHub run page fetched directly as authentic HTTP 200 HTML and GitHub CSS, rendered in Chromium and cropped to the actual run summary showing Success (8s). Interactive graph and logs not captured; no mock content.

**Portfolio screenshot:** public/assets/github-actions.png.

### [SmartTracker — Activity Tracking Prototype](https://github.com/Hamza54523/smart_tracker-app)
Flutter prototype with GPS location and Google Maps, activity capture with photos, local activity history, and a REST API client for activity synchronization.

**Stack:** Flutter, Dart, Google Maps, Geolocator, Provider, REST

**Verification:** Source inspected; no runnable platform scaffold in this checkout and Flutter SDK unavailable. API, maps and device capabilities not verified. Optional project if more mobile work is desired.

### Property Hub (retained from original portfolio)
Existing portfolio content retained; no matching public repository or runtime evidence identified. No invented project URL or screenshot.

## Remaining repositories

- [hamza-portfolio](https://github.com/Hamza54523/hamza-portfolio): Portfolio itself; redundant as project listing.
- [devops-lab-app](https://github.com/Hamza54523/devops-lab-app): Small Flask hello-world pipeline demo; fold into DevOps coursework rather than standalone.
- [hello-javascript-action](https://github.com/Hamza54523/hello-javascript-action): Companion custom action; group with GitHub Actions coursework.
- [devops-git-challenge](https://github.com/Hamza54523/devops-git-challenge): Git commands class exercise; not standalone portfolio item.
- [smart_tracker](https://github.com/Hamza54523/smart_tracker): Empty repo; skip.
- [-Travel-Guide-App](https://github.com/Hamza54523/-Travel-Guide-App): Flutter static destination list prototype; source reviewed, not run; lower priority.
- [my_app](https://github.com/Hamza54523/my_app): Small bidding counter Flutter UI; lower priority.
- [Car-Rental-System](https://github.com/Hamza54523/Car-Rental-System): Java Swing desktop rental system in zip, includes database integration but no usable display/server; lower priority, avoid screenshots not verified.
- [DS-Project](https://github.com/Hamza54523/DS-Project): C++ ride booking console source pasted in README; extracted and compiled successfully with g++ C++17, ran main menu/exit. Lower priority; no application UI screenshot.
- [Data-Structure-Project](https://github.com/Hamza54523/Data-Structure-Project): Empty; skip.

## Evidence boundaries
- CivSync is a team-built project; do not claim sole authorship. A temporary SQLite configuration was used for local operation rather than the production PostgreSQL deployment. The public demo was unavailable and no live demo link is claimed. Map tiles were unavailable during the local check; that screenshot is intentionally not featured.
- Student Management was run with synthetic/example data.
- The Flutter SDK and external Firebase/maps services were not available for safe runtime verification. No fake mobile screenshots or cloud credentials were used.
- The GitHub Actions screenshot is a rendering of the actual public run summary and does not show expanded logs. The custom JavaScript action and secondary console examples are supporting evidence, not additional featured apps.

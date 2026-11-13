# DEV.md — Catalogue des outils DanaTools

> Document de référence pour Claude Code et les développeurs DanaTools. Ce catalogue est une vision cible : tous les outils ne sont pas à développer immédiatement.

## 1. Objectif

DanaTools est un portail d'utilitaires en ligne pour développeurs, informaticiens, étudiants et professionnels du numérique, avec une extension vers les outils business.

Principes :
- outils simples, rapides et fiables ;
- traitements dans le navigateur quand possible ;
- confidentialité des données ;
- catalogue organisé par catégories ;
- MVP stable avant l'élargissement ;
- aucun outil non implémenté ne doit être affiché comme fonctionnel.

## 2. Catégories

1. Code & Programming
2. Data & SQL
3. Encoding & Converters
4. Security & Crypto
5. API & Network
6. Git & Collaboration
7. DevOps & Linux
8. Frontend & Design
9. Testing & Mock Data
10. Date, Time & Calculations
11. Text & Productivity
12. AI & LLM
13. Business & Documents

## 3. Catalogue complet

### A. Manipulation de données (JSON, YAML, XML, CSV)
- JSON Formatter — formater JSON
- JSON Validator — vérifier la validité
- JSON Minifier — réduire la taille
- JSON Beautifier — indenter
- JSON Viewer — explorer en arbre
- JSON Diff — comparer deux JSON
- JSON Sort Keys — trier propriétés
- JSON to YAML / YAML to JSON — conversion
- YAML Formatter / Validator
- XML Formatter / Validator
- XML to JSON / JSON to XML
- CSV to JSON / JSON to CSV
- CSV Formatter
- JSONPath Tester
- JSON Schema Validator
- TOML Formatter / TOML to JSON
- SQL Formatter / SQL Minifier

### B. Encodage et décodage
- Base64 Encoder / Decoder
- Base64 File Encoder
- URL Encoder / Decoder
- URL Parser
- Query String Parser
- HTML Entity Encoder / Decoder
- Unicode Converter
- ASCII Converter
- Binary Converter
- Hex Converter
- Decimal Converter
- Octal Converter
- Base Converter
- Base64 Image Converter
- Base58 Encoder / Decoder

### C. JavaScript, TypeScript et programmation
- JavaScript Formatter
- TypeScript Formatter
- HTML Formatter
- CSS Formatter
- JavaScript Minifier
- CSS Minifier
- HTML Minifier
- Code Diff Checker
- Code Beautifier
- HTML to JSX Converter
- JSON to TypeScript
- JSON to Java
- JSON to Go
- SQL to TypeScript
- SQL to Java
- SQL to Prisma
- Regex Tester
- Regex Generator
- Regex Explainer
- Regex Replace
- Regex Extractor
- Markdown Editor / Preview
- Markdown to HTML
- HTML to Markdown
- Markdown Table Generator

### D. API et HTTP
- API Request Tester
- REST API Tester
- GraphQL Query Tester
- WebSocket Tester
- HTTP Headers Parser / Generator
- HTTP Status Codes
- HTTP Status Checker
- cURL Generator
- cURL to JavaScript (fetch)
- cURL to Axios
- cURL to Python
- cURL to PHP
- cURL to Go
- OpenAPI Validator / Viewer
- API Response Formatter
- API Mock Generator
- CORS Tester
- Content-Type Lookup
- User-Agent Parser

### E. Authentification et sécurité
- JWT Decoder
- JWT Validator
- JWT Generator (test)
- JWT Expiration Checker
- Password Generator
- Password Strength Checker
- Hash Generator
- SHA-256 / SHA-512 Generator
- MD5 Generator
- HMAC Generator
- Bcrypt Generator / Verifier
- API Key Generator
- Token Generator
- UUID Generator / Validator
- ULID Generator
- NanoID Generator
- RSA Key Generator
- AES Encrypt / Decrypt
- Certificate Decoder
- PEM Converter
- File Checksum / SHA File Checker
- Secret Scanner
- Data Redactor

> Sécurité : décoder un JWT ne signifie pas vérifier sa signature. Les outils crypto doivent expliciter leurs limites, utiliser des bibliothèques fiables et ne jamais transmettre les secrets saisis.

### F. SQL et bases de données
- SQL Formatter / Minifier
- SQL Query Builder
- SQL Generator
- SQL to Prisma
- Prisma Schema Formatter
- Prisma Model Generator
- SQL Insert / Update / Delete / Select Generator
- SQL Join Visualizer
- SQL Explain Formatter
- ER Diagram Generator
- DB Schema Visualizer
- SQL Data Generator
- MongoDB Query Builder
- MongoDB JSON Formatter
- ObjectId Generator / Decoder

### G. Git et GitHub
- Gitignore Generator
- Git Commit Message Generator
- Git Branch Name Generator
- Git Diff Viewer
- Git Patch Viewer
- Git Merge Conflict Helper
- GitHub Actions YAML Generator / Validator
- README Generator
- License Generator
- Changelog Generator
- Semantic Version Calculator
- Conventional Commit Builder

### H. Linux, DevOps et Docker
- chmod Calculator
- Cron Expression Generator / Parser
- Crontab Generator
- Docker Run to Compose
- Docker Compose Generator / Validator
- Dockerfile Generator / Formatter
- Nginx Config Generator
- Apache Config Generator
- Systemd Service Generator
- .env Parser
- .env to JSON / JSON to .env
- Environment Variables Validator
- Kubernetes YAML Validator / Generator
- Log Formatter / Analyzer
- Nginx Log Analyzer
- Apache Log Analyzer
- Docker Logs Formatter

### I. Réseau et IP
- IPv4 Calculator
- IPv6 Calculator
- CIDR Calculator
- Subnet Calculator
- IP Range Calculator
- IP Address Converter
- MAC Address Formatter
- DNS Record Formatter
- DNS Zone Generator
- URL Redirect Checker
- HTTP Request Builder
- User-Agent Generator
- Network Port Reference

### J. Frontend, UI/UX et design
- Color Picker
- HEX to RGB
- RGB to HSL
- HSL to HEX
- Color Palette Generator
- Gradient Generator
- Box Shadow Generator
- CSS Border Generator
- CSS Transform Generator
- CSS Animation Generator
- CSS Flexbox Playground
- CSS Grid Generator
- CSS Units Converter
- CSS Clamp Generator
- Glassmorphism Generator
- Neumorphism Generator
- Tailwind Converter
- Tailwind Class Formatter
- Responsive Breakpoint Generator
- Favicon Generator
- SVG Optimizer / Viewer
- SVG to PNG
- Icon Generator
- Image Compressor / Resizer / Cropper
- Image to WebP / AVIF
- Image Metadata Viewer
- Code Screenshot Generator

### K. Données de test et mock
- Mock Data Generator
- Fake User Generator
- Fake Email Generator
- Fake Address Generator
- Fake Company Generator
- Fake Product Generator
- Lorem Ipsum Generator
- Random Number / Date / Color / String Generator
- Test Data Generator
- JSON Mock Generator
- SQL Mock Generator
- Faker JSON Generator
- CSV Test Data Generator

### L. Temps, dates et calculs
- Unix Timestamp Converter
- Date to Timestamp
- Timezone Converter
- Date Difference Calculator
- Date Formatter
- ISO 8601 Converter
- Epoch Converter
- Time Duration Calculator
- Stopwatch
- Countdown
- Unit Converter
- Bytes Converter
- Data Transfer Calculator
- Percentage Calculator
- Ratio Calculator

### M. Texte et productivité
- Text Diff Checker
- Text Case Converter (camelCase, snake_case, etc.)
- Text Cleaner
- Text Deduplicator
- Text Sorter
- Text Reverser
- Word Counter
- Character Counter
- Line Counter
- Whitespace Remover
- Slug Generator
- HTML Table Generator
- Markdown Table Generator
- QR Code Generator
- Barcode Generator

### N. IA, LLM et MCP
- Prompt Builder
- Prompt Template Generator
- Prompt Formatter
- Token Counter (approximation)
- LLM Cost Calculator
- Context Window Calculator
- AI JSON Validator
- JSONL Validator / Formatter
- Chat Dataset Generator
- Prompt Diff Checker
- AI Output Comparator
- Embedding Similarity Calculator
- RAG Chunking Tool
- Markdown to AI Dataset
- MCP Config Generator
- MCP JSON Validator
- OpenAPI to AI Tools
- AI Data Redactor

### O. Business et documents (extension)
- Invoice Generator (facture PDF)
- Quote Generator (devis PDF)
- VAT Calculator
- Margin Calculator
- Currency Converter (MGA/EUR/USD, taux daté)
- QR Code Generator
- PDF Merger / Splitter / Compressor
- PDF to Images
- Image to PDF

## 4. Priorité de développement

### P0 — MVP initial (30 outils)
1. JSON Formatter & Validator
2. JSON to TypeScript
3. JSON to YAML / YAML to JSON
4. JSON Diff
5. CSV to JSON / JSON to CSV
6. SQL Formatter
7. Regex Tester
8. Base64 Encoder/Decoder
9. URL Encoder/Decoder
10. JWT Decoder
11. UUID Generator
12. Password Generator
13. Hash Generator
14. Unix Timestamp Converter
15. Cron Generator
16. Gitignore Generator
17. .env Parser
18. cURL to Fetch/Axios
19. HTTP Status Lookup
20. HTTP Headers Parser
21. URL Parser
22. CIDR Calculator
23. chmod Calculator
24. Docker Run to Compose
25. Docker Compose Validator
26. Color Converter
27. CSS Gradient Generator
28. Tailwind Converter
29. Mock Data Generator
30. JSON Schema Validator

### P1 — Extension
Ajouter les outils simples restants selon demandes utilisateurs, trafic SEO et valeur réelle.

### P2 — Outils avancés
- API Tester avancé
- SQL Playground
- Visualiseur de schéma DB
- Analyseurs de logs
- Outils réseau nécessitant un backend
- Outils AI/LLM, MCP et RAG

### P3 — Business
- Factures, devis, TVA, marge et conversion de devises
- PDF et outils de documents
- Premium/Business après validation de la demande

## 5. Ordre recommandé des 30 premiers outils

| # | Outil | Catégorie |
|---:|---|---|
| 1 | JSON Formatter & Validator | Code |
| 2 | JSON to TypeScript | Code |
| 3 | JSON to YAML / YAML to JSON | Data |
| 4 | JSON Diff | Data |
| 5 | CSV to JSON / JSON to CSV | Data |
| 6 | SQL Formatter | SQL |
| 7 | Regex Tester | Code |
| 8 | Base64 Encoder/Decoder | Encoding |
| 9 | URL Encoder/Decoder | Encoding |
| 10 | JWT Decoder | Security |
| 11 | UUID Generator | Security |
| 12 | Password Generator | Security |
| 13 | Hash Generator | Security |
| 14 | Unix Timestamp Converter | Time |
| 15 | Cron Generator | DevOps |
| 16 | Gitignore Generator | Git |
| 17 | .env Parser | DevOps |
| 18 | cURL to Fetch/Axios | API |
| 19 | HTTP Status Lookup | API |
| 20 | HTTP Headers Parser | API |
| 21 | URL Parser | API |
| 22 | CIDR Calculator | Network |
| 23 | chmod Calculator | Linux |
| 24 | Docker Run to Compose | DevOps |
| 25 | Docker Compose Validator | DevOps |
| 26 | Color Converter | Frontend |
| 27 | CSS Gradient Generator | Frontend |
| 28 | Tailwind Converter | Frontend |
| 29 | Mock Data Generator | Testing |
| 30 | JSON Schema Validator | Testing |

## 6. Principes techniques communs

- Chaque outil possède un slug stable, un titre, une description, une catégorie, des mots-clés, un statut et une priorité.
- Les métadonnées sont centralisées dans un registre.
- Séparer logique métier et interface ; tester la logique indépendamment.
- Privilégier le traitement local.
- Prévoir validation, erreurs lisibles et actions copier/télécharger/réinitialiser.
- Les outils non terminés ont le statut `coming-soon`.
- Les outils API/réseau gèrent CORS, sécurité, limites et erreurs.
- Les outils cryptographiques utilisent des bibliothèques fiables et des sources aléatoires sûres.
- Ne pas stocker mots de passe, tokens, secrets ou contenus sensibles.
- Prévoir tests unitaires, tests composants et E2E pour les outils prioritaires.

## 7. Registre des outils — structure indicative

```ts
type ToolStatus = "available" | "coming-soon";

type ToolDefinition = {
  slug: string;
  name: string;
  description: string;
  category: string;
  keywords: string[];
  status: ToolStatus;
  priority: "P0" | "P1" | "P2" | "P3";
  clientOnly: boolean;
};
```

Exemple :

```ts
{
  slug: "json-formatter",
  name: "JSON Formatter",
  description: "Formater et valider du JSON directement dans le navigateur.",
  category: "data",
  keywords: ["json", "format", "validator", "developer"],
  status: "available",
  priority: "P0",
  clientOnly: true
}
```

Adapter ces types à l'architecture réelle du projet ; ne pas copier sans audit.

## 8. Consignes à Claude Code

1. Lire ce fichier avant toute implémentation.
2. Auditer le dépôt et le registre actuel.
3. Implémenter par lots, en commençant par P0.
4. Pour chaque outil : spécification, UI, logique, validation, tests, SEO et documentation.
5. Identifier les outils nécessitant backend, API externe, licence ou attention sécurité.
6. Maintenir le statut du catalogue à jour.
7. Ne jamais déclarer un outil disponible sans tests.
8. Demander validation avant changement de stack ou service payant.
9. Documenter choix et limites.

## 9. Definition of Done

Un outil est livré lorsque :
- interface responsive et accessible ;
- entrées validées ;
- résultats corrects sur cas usuels et limites ;
- erreurs compréhensibles ;
- actions copier/télécharger fonctionnelles ;
- tests essentiels passants ;
- metadata SEO renseignées ;
- confidentialité et dépendances documentées ;
- statut du catalogue défini sur `available`.

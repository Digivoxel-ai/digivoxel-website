# DIGIVOXEL AI Assistant Knowledge Base

Keep all approved company documents here (separate from application code).

## How to Add or Update Information
1. **FAQs**: Edit `knowledge_base/docs/faqs.json` to add or update question-answer pairs.
2. **Company Documents**: Add or update `.md` or `.txt` files in `knowledge_base/docs/` (e.g., company profile, founder/team bio, service deliverables, case studies, approved pricing ranges).
3. **Rebuild**: Run `npm run build` inside `digivoxel-website/`. The build script automatically chunks, indexes, and outputs `site/assets/data/knowledge-index.json` for the GoDaddy-hosted chatbot.

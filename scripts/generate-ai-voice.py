"""Generate natural human neural MP3 voice clips (Neerja only) for DIGIVOXEL AI Assistant."""

from __future__ import annotations

import asyncio
import hashlib
import json
import re
from pathlib import Path

import edge_tts

ROOT = Path(__file__).resolve().parent.parent
AUDIO_DIR = ROOT / "site" / "assets" / "audio" / "ai"
MAP_FILE = ROOT / "site" / "assets" / "data" / "ai-voice-map.json"
VOICE = "en-IN-NeerjaNeural"


def clean_markdown(text: str) -> str:
    s = str(text or "")
    s = re.sub(r"\*\*([^*]+)\*\*", r"\1", s)
    s = re.sub(r"__([^_]+)__", r"\1", s)
    s = re.sub(r"`([^`]+)`", r"\1", s)
    return re.sub(r"\s+", " ", s).strip()


def concise_text(text: str, max_sentences: int = 2) -> str:
    clean = clean_markdown(text)
    parts = re.split(r"(?<=[.!?])\s+(?=[A-Z0-9\"'])", clean)
    if len(parts) <= max_sentences:
        return clean
    return " ".join(parts[:max_sentences]).strip()


def humanize_for_speech(text: str) -> str:
    s = clean_markdown(text)
    s = re.sub(r"\bDIGIVOXEL\b", "Digivoxel", s)
    s = re.sub(r"\bDigiVoxel\b", "Digivoxel", s)
    s = re.sub(r"\bANAGANAGA\b", "Anaganaga", s)
    s = re.sub(r"\bUI/UX\b", "user interface and user experience", s, flags=re.IGNORECASE)
    s = re.sub(r"\b(\d+)M\+", r"\1 million plus", s, flags=re.IGNORECASE)
    s = re.sub(r"\b(\d+)\+", r"\1 plus", s)
    s = re.sub(r"\b0([1-9])\s+", r"\1, ", s)
    s = re.sub(r"\b([1-9])\)\s*", r"\1, ", s)
    s = s.replace("—", ", ").replace("–", ", ")
    return re.sub(r"\s+", " ", s).strip()


def clip_key(text: str) -> str:
    norm = re.sub(r"\s+", " ", str(text or "")).strip().lower()
    return hashlib.sha1(norm.encode("utf-8")).hexdigest()[:16]


TEXTS = [
    # Welcome & Tour
    "Hi! Welcome to DIGIVOXEL. I'm your AI assistant. I can help you explore our company, understand our services, discover our work and answer any questions. Would you like me to take you on a quick website tour?",
    "Welcome to DIGIVOXEL — The Voice of Digital. Here on our homepage, we introduce how we unite strategy, design, technology, and marketing to help brands grow.",
    "This is our About page. Operating in India since 2019, DIGIVOXEL has partnered with 50+ brands across 220+ successful projects and 500M+ impressions — guided by Clarity, Craft, Honesty, and zero generic templates.",
    "Here are our 7 core services: Brand Strategy, Visual Identity, Digital Marketing, Performance Ads, Social Media, SEO & Growth, and Media Planning.",
    "Our working process follows 4 clear steps: 01 Discover, 02 Strategize, 03 Execute, and 04 Optimize — before a single rupee is spent.",
    "Here is our selected work — including Alongside (Visual Identity), Hypertech (Digital Marketing), Redefine Flow (Brand Strategy), and Recap (Media Planning).",
    "Ready to collaborate? Right here in 'Tell us the goal', you can send us your brief, email anaganagadigivoxel@gmail.com, or call +91 89196 23252.",
    "Tour complete! Feel free to ask any questions or submit your project details.",
    # Core intents
    "Hi there! I'm DIGIVOXEL's AI guide. I can walk you through our services, past projects, working process, or help you get in touch with our team. What would you like to explore?",
    "DIGIVOXEL is based in Hyderabad, India. You can reach our team by email at anaganagadigivoxel@gmail.com or call +91 89196 23252, or share your project details right here below!",
    "We follow a clear 4-step process: 01 Discover your market and audience, 02 Strategize the roadmap, 03 Execute with creative and media precision, and 04 Optimize based on real metrics.",
    "Our featured case studies include Alongside, Hypertech, Redefine Flow, Recap, and Lumina Legal. Ask me about any of them — for example, 'explain the first one'!",
    "Anaganaga DIGIVOXEL — The Voice of Digital — is a creative and digital growth agency in Hyderabad, India, building brands since 2019. We've partnered with 50+ brands across 220+ projects and delivered 500M+ impressions.",
    "We handle personal data under India's DPDP Act, 2023. We only collect enquiry details you submit (like name, email, phone, and message), never ask for passwords or financial credentials, and never load advertising cookies without consent. For any privacy questions, contact anaganagadigivoxel@gmail.com.",
    "Since 2019, DIGIVOXEL has partnered with 50+ brands across brand, ecommerce, service, and local-business categories, completing 220+ successful projects and delivering 500M+ impressions.",
    "Our purpose is to help businesses stand out, scale faster, and lead their market through bold strategy, powerful design, innovative technology, and intelligent marketing — guided by Never generic, Data first, Precision, Transparency, and Predictable growth.",
    "We offer 7 core services: 1) Brand Strategy, 2) Visual Identity, 3) Digital Marketing, 4) Performance Ads, 5) Social Media, 6) SEO & Growth, and 7) Media Planning. You can ask me to explain any one — like 'explain the first one'!",
    "DIGIVOXEL was founded by Rajveer. Today, DIGIVOXEL operates as a dedicated team of designers, editors, video generators and developers who launch every campaign with close attention to detail.",
    "I'm DIGIVOXEL's website guide — I focus on our branding, digital marketing, SEO, web, and growth services, our portfolio, or connecting you with our team at anaganagadigivoxel@gmail.com!",
    "DIGIVOXEL is a creative and digital growth agency in Hyderabad, India, offering Brand Strategy, Visual Identity, Digital Marketing, Performance Ads, Social Media, SEO & Growth, and Media Planning. Ask me about any service, our projects, or reach our team at anaganagadigivoxel@gmail.com!",
]


async def main() -> None:
    AUDIO_DIR.mkdir(parents=True, exist_ok=True)
    MAP_FILE.parent.mkdir(parents=True, exist_ok=True)

    kb_path = ROOT / "site" / "assets" / "data" / "knowledge-index.json"
    all_texts = list(TEXTS)
    if kb_path.exists():
        kb = json.loads(kb_path.read_text(encoding="utf-8"))
        for doc in kb.get("docs", []):
            cat = doc.get("category")
            if cat == "service":
                covers = doc.get("covers") or []
                approach = doc.get("approach") or []
                intro = doc.get("short") or doc.get("intro") or doc.get("text") or ""
                if intro:
                    s = f"Certainly! {doc['title']} is all about {concise_text(intro, 2)} " + (
                        f"It includes {', '.join(covers[:3])}." if covers else ""
                    )
                    all_texts.append(s.strip())
                if covers:
                    items = ", ".join(covers[:5])
                    all_texts.append(f"Certainly! Our {doc['title']} service covers {items}. Would you like to know how we get started?")
                if approach:
                    steps = " ".join(approach[:2])
                    all_texts.append(f"Here's how we approach {doc['title']}: {steps}")
            elif cat == "portfolio":
                c2 = concise_text(doc.get("text", ""), 2)
                c3 = concise_text(doc.get("text", ""), 3)
                all_texts.append(f"Sure! Let's look at {doc['title']}. {c2}")
                all_texts.append(f"Sure! {doc['title']}: {c2}")
                all_texts.append(f"Here's a closer look at {doc['title']}: {c3}")
            elif doc.get("text"):
                all_texts.append(concise_text(doc["text"], 2))
                c3 = concise_text(doc["text"], 3)
                all_texts.append(f"Here's a closer look at {doc['title']}: {c3}")

    voice_map: dict[str, str] = {}
    unique_texts = list(dict.fromkeys(t for t in all_texts if t and t.strip()))
    generated_count = 0
    for text in unique_texts:
        key = clip_key(text)
        norm_text = re.sub(r"\s+", " ", str(text or "")).strip().lower()
        out_path = AUDIO_DIR / f"{key}.mp3"
        voice_map[norm_text] = f"/assets/audio/ai/{key}.mp3"
        if not out_path.exists():
            spoken = humanize_for_speech(text)
            comm = edge_tts.Communicate(spoken, VOICE)
            await comm.save(str(out_path))
            generated_count += 1
            print(f"Generated {out_path.name}")

    MAP_FILE.write_text(json.dumps(voice_map, indent=2), encoding="utf-8")
    print(f"Total Neerja clips mapped: {len(voice_map)} (newly generated: {generated_count})")


if __name__ == "__main__":
    asyncio.run(main())

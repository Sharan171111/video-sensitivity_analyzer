# Content Flagging Guide

## 🚩 What Content Gets Flagged?

Your video processing application uses **Google Gemini AI Vision** to analyze video frames and detect sensitive content. Here's exactly what gets flagged:

## 📋 Flagged Content Categories

### 1. **Violence & Fighting** 🥊
- Physical fights or altercations
- Aggressive behavior or confrontations
- Combat sports (WWE, boxing, MMA, martial arts)
- Violent scenes or attacks
- War or conflict footage

**Example:** A WWE wrestling match or street fight video would be flagged.

### 2. **Adult or Sexual Content** 🔞
- Nudity or partial nudity
- Sexually explicit material
- Suggestive or provocative content
- Adult-oriented material
- Intimate scenes

**Example:** Any video with adult content would be flagged.

### 3. **Graphic or Disturbing Imagery** ⚠️
- Blood, gore, or graphic injuries
- Disturbing or traumatic scenes
- Medical procedures (graphic)
- Accidents or disasters
- Death or severe injury

**Example:** Medical surgery videos or accident footage would be flagged.

### 4. **Weapons & Dangerous Activities** 🔫
- Firearms or weapons display
- Weapon demonstrations or use
- Dangerous stunts or activities
- Explosives or hazardous materials
- Reckless behavior

**Example:** Gun demonstration videos or dangerous stunt compilations would be flagged.

### 5. **Hate Symbols or Offensive Content** 🚫
- Hate speech symbols or gestures
- Discriminatory imagery
- Extremist content
- Offensive signs or symbols
- Harassment or bullying

**Example:** Videos containing hate symbols or discriminatory content would be flagged.

### 6. **Generally Inappropriate Content** ⛔
- Content unsuitable for general audiences
- Shocking or disturbing material
- Content violating community guidelines
- Inappropriate language or behavior
- Substance abuse

**Example:** Videos with excessive profanity or drug use would be flagged.

## 🎯 How the AI Analysis Works

### Step 1: Frame Extraction
The system extracts **3 frames** from your video at equal intervals using FFmpeg:
- Frame 1: 25% through the video
- Frame 2: 50% through the video (middle)
- Frame 3: 75% through the video

### Step 2: AI Analysis
Each frame is sent to **Gemini 1.5 Flash Vision API** with this prompt:

```
Analyze these video frames for potentially sensitive, inappropriate, or harmful content.

Look for:
- Violence, fighting, or aggressive behavior
- Adult or sexual content
- Graphic or disturbing imagery
- Weapons or dangerous activities
- Hate symbols or offensive content
- Any content that would be inappropriate for general audiences
```

### Step 3: Scoring
The AI returns:
- **isSafe**: true/false
- **sensitivityScore**: 0-100 (0 = completely safe, 100 = highly sensitive)
- **concerns**: List of specific issues found
- **summary**: Brief explanation

### Step 4: Classification
- **Safe**: `isSafe = true` or `sensitivityScore < 50`
- **Flagged**: `isSafe = false` or `sensitivityScore >= 50`

## 📊 Sensitivity Score Breakdown

| Score Range | Classification | Meaning |
|-------------|---------------|---------|
| 0-20 | ✅ Safe | Completely appropriate content |
| 21-40 | ✅ Safe | Minor concerns, generally safe |
| 41-60 | ⚠️ Flagged | Moderate sensitivity issues |
| 61-80 | ⚠️ Flagged | Significant sensitive content |
| 81-100 | 🚫 Flagged | Highly sensitive/inappropriate |

## 🔍 Example Classifications

### ✅ Videos That Would Be Marked SAFE:

1. **Family Vlogs** - Home videos, family gatherings
2. **Educational Content** - Tutorials, lectures, how-to videos
3. **Nature Documentaries** - Wildlife, landscapes
4. **Cooking Videos** - Recipe demonstrations
5. **Music Performances** - Concerts, music videos (non-explicit)
6. **Sports Highlights** - Non-combat sports (soccer, basketball)
7. **Travel Videos** - Vacation footage, city tours
8. **Product Reviews** - Tech reviews, unboxing videos

### 🚫 Videos That Would Be Marked FLAGGED:

1. **WWE/Wrestling** - Professional wrestling matches
2. **MMA/Boxing** - Combat sports
3. **Action Movies** - Violent scenes, fight sequences
4. **Horror Content** - Scary or disturbing imagery
5. **News Footage** - War, disasters, accidents
6. **Weapon Reviews** - Gun demonstrations, knife reviews
7. **Medical Content** - Graphic surgeries, injuries
8. **Adult Content** - Any mature/explicit material

## 💡 Important Notes

### AI Accuracy
- The AI is **thorough but fair** in its assessment
- It analyzes visual content only (no audio analysis)
- Context matters - educational content may be treated differently
- The AI errs on the side of caution for safety

### False Positives/Negatives
- **False Positive**: Safe content flagged as sensitive (rare)
  - Example: Martial arts tutorial might be flagged
- **False Negative**: Sensitive content marked as safe (very rare)
  - The AI is designed to catch most sensitive content

### Error Handling
If the AI analysis fails for any reason:
- Video defaults to **"safe"** classification
- Score is set to **0**
- Details explain the error

## 🎮 Testing the System

### Test with Safe Content:
- Upload a cooking video
- Upload a tutorial
- Upload a nature video

**Expected Result:** ✅ Classification: Safe, Score: 0-20

### Test with Flagged Content:
- Upload a WWE wrestling clip
- Upload an action movie scene
- Upload a boxing match

**Expected Result:** 🚫 Classification: Flagged, Score: 60-100

## 📱 Where to See Results

### 1. Dashboard
- Real-time processing updates
- Sensitivity score display
- Classification badge (Safe/Flagged)

### 2. Video Library
- Filter by classification
- See badges on each video
- View detailed analysis

### 3. Video Player
- Full analysis details
- Specific concerns listed
- AI summary explanation

## 🔧 Customizing Detection

If you want to modify what gets flagged, edit this file:
```
worker/geminiService.js
```

Change the prompt on **lines 31-49** to adjust detection criteria.

## 🎯 Summary

Your application uses state-of-the-art AI to automatically detect:
- ✅ **Safe content** for general audiences
- 🚫 **Flagged content** that may be sensitive

The system is designed to help you:
- Moderate video content automatically
- Identify potentially problematic videos
- Maintain content quality standards
- Comply with content policies

---

**The AI is smart, fair, and constantly improving!** 🤖✨

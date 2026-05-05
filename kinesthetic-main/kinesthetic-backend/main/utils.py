import re
from keybert import KeyBERT
from unstructured.partition.auto import partition

# Initialize the model globally to prevent reloading on every request
kw_model = KeyBERT()

def extract_text_from_file(file_path):
    """Extracts raw text from PDF or PPTX files."""
    elements = partition(filename=file_path)
    # Filter for actual text to avoid garbage metadata
    text = "\n".join([str(el) for el in elements if hasattr(el, 'text')])
    return text

def generate_game_tokens(file_path, top_n=12):
    """
    Extracts key tokens and generates contextual clues for games.
    """
    text = extract_text_from_file(file_path)
    
    # Extract 1-2 word keywords
    keywords = kw_model.extract_keywords(
        text, 
        keyphrase_ngram_range=(1, 2), 
        stop_words='english', 
        top_n=top_n
    )
    
    game_data = []
    # Split text into sentences to find clues
    sentences = re.split(r'(?<=[.!?]) +', text) 
    
    for kw, score in keywords:
        clue = "Definition not found."
        
        # Find the first sentence containing the keyword to serve as a clue
        for sentence in sentences:
            if kw.lower() in sentence.lower() and len(sentence) < 200:
                # Blank out the keyword in the sentence
                pattern = re.compile(re.escape(kw), re.IGNORECASE)
                clue = pattern.sub("_____", sentence).strip()
                break
        
        game_data.append({
            "token": kw.upper().replace(" ", ""), # For crossword grid
            "display_word": kw,                   # For flashcards
            "clue": clue,
            "relevance_score": round(score, 3)
        })
        
    return game_data
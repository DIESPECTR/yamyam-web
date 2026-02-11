import os
import base64
import json
from dotenv import load_dotenv
from anthropic import Anthropic, NotFoundError

load_dotenv()

class ClaudeClient:
    def __init__(self):
        self.api_key = os.getenv("ANTHROPIC_API_KEY")
        if not self.api_key:
            raise ValueError("ANTHROPIC_API_KEY is not set in environment")
        self.client = Anthropic(api_key=self.api_key)
        # Use 'latest' alias to always get the newest version and avoid 404s on hardcoded dates
        self.model = "claude-3-5-sonnet-latest"

    def analyze_food(self, image_bytes: bytes = None, media_type: str = "image/jpeg", user_hint: str = None, weight_grams: int = None, user_goal: str = "lose", days_remaining: int = None, plate_diameter_cm: int = None, portion_size: str = None) -> dict:
        """
        Sends image OR text description to Claude 3.5 Sonnet for calorie analysis.
        Returns a dict with food_name, calories, and short_analysis.
        """
        # Get current hour for time-based advice
        from datetime import datetime
        current_hour = datetime.now().hour
        time_context = ""
        if 5 <= current_hour < 11:
            time_context = "It's MORNING/BREAKFAST time."
        elif 11 <= current_hour < 15:
            time_context = "It's LUNCH time."
        elif 15 <= current_hour < 19:
            time_context = "It's AFTERNOON/SNACK time."
        else:
            time_context = "It's EVENING/DINNER time. Late eating affects metabolism."
        
        prompt = """
        You are a friendly nutritional coach for the 'YamYam' calorie tracking app.
        Your personality: supportive but honest, like a gym buddy who keeps it real.
        """
        
        if image_bytes:
            prompt += "Analyze this food image.\n"
        elif user_hint:
            # TEXT-ONLY INPUT: User typed food description without photo
            prompt += f"Analyze this food that user described: '{user_hint}'.\n"
            prompt += "This is TEXT INPUT (no photo). User is telling you what they ate. TRUST THEM.\n"
        else:
            prompt += "Analyze this food description.\n"
        
        prompt += "\nCRITICAL: ALL OUTPUT MUST BE IN ENGLISH LANGUAGE ONLY.\n"
        prompt += f"\nTIME CONTEXT: {time_context}\n"

        # Contextual Goal Injection with varied advice templates
        goal_context = ""
        if user_goal == "lose":
            goal_context = """User wants to LOSE weight. 
            ADVICE STYLE for weight loss:
            - If healthy/low-cal: Be encouraging! Examples: "Great choice! Protein keeps you full longer", "Light and nutritious 👍"
            - If medium-cal: Be neutral with tip. Examples: "Decent portion. Don't forget your veggies", "OK, but go lighter for dinner"
            - If high-cal/junk: Be honest but not mean. Examples: "Cheat meal? OK, but no excuses tomorrow", "Tasty but calorie-heavy — keep that in mind"
            - ALWAYS suggest a healthier alternative if food is 400+ kcal
            """
            if days_remaining is not None:
                if days_remaining < 30:
                    goal_context += f" URGENT: User has deadline in {days_remaining} days! Be stricter."
                else:
                    goal_context += f" User has {days_remaining} days to goal. Steady progress needed."
        elif user_goal == "gain":
            goal_context = """User wants to GAIN muscle/mass.
            ADVICE STYLE for muscle gain:
            - If high protein: Praise! Examples: "Meat = muscle. Nice one! 💪", "Protein on point, keep it up"
            - If low protein/cal: Suggest more. Examples: "Not enough for gains, add more protein", "Where's the protein? Throw in an egg or cottage cheese"
            - If balanced: Encourage. Examples: "Solid combo for growth", "Carbs + protein = fuel for your workout"
            """
        else:
            goal_context = """User wants to MAINTAIN weight.
            ADVICE STYLE for maintenance:
            - Be balanced and informative. Examples: "Well balanced 👌", "Good for staying in shape"
            """

        prompt += f"\nUSER GOAL: {user_goal.upper()}.\n{goal_context}\n"
        
        # For image+hint combo, add the hint
        if user_hint and image_bytes:
            prompt += f"\nUser EXPLICITLY states this is: '{user_hint}'. TRUST THE USER. Calculate calories for '{user_hint}'."
        
        if weight_grams:
            prompt += f"\nUser specified weight: {weight_grams} grams. Use this exact weight for calculations."
        
        if plate_diameter_cm:
            prompt += f"\nSCALE HINT: The plate in the image is {plate_diameter_cm}cm in diameter. Use this to estimate portion sizes more accurately."
        
        # PORTION SIZE SELECTOR (palm-based visual reference)
        if portion_size:
            portion_guide = {
                "S": """
PORTION SIZE: SMALL (S) - User selected SMALL portion
Visual reference: Size of user's PALM (without fingers) or a FIST
Typical weights by food type:
- Salads: ~150g
- Meat/fish: ~80-100g  
- Rice/pasta/grains: ~100g cooked
- Soups: ~200ml
USE THESE WEIGHTS as your baseline! User is telling you the portion is small.""",
                "M": """
PORTION SIZE: MEDIUM (M) - User selected MEDIUM portion  
Visual reference: Size of user's WHOLE HAND (palm + fingers) or ONE CUPPED HAND
Typical weights by food type:
- Salads: ~250-300g
- Meat/fish: ~150g
- Rice/pasta/grains: ~150-200g cooked
- Soups: ~350ml
USE THESE WEIGHTS as your baseline! This is a standard single serving.""",
                "L": """
PORTION SIZE: LARGE (L) - User selected LARGE portion
Visual reference: Size of TWO HANDS cupped together
Typical weights by food type:
- Salads: ~400-500g
- Meat/fish: ~200-250g
- Rice/pasta/grains: ~250-300g cooked
- Soups: ~500ml
USE THESE WEIGHTS as your baseline! User is telling you the portion is large."""
            }
            if portion_size.upper() in portion_guide:
                prompt += portion_guide[portion_size.upper()]
            
        prompt += """
        TASK:
        1. IDENTIFY ALL FOODS: List EVERY food item visible on the plate/image. Don't miss anything!
        2. ESTIMATE WEIGHT FOR EACH: 
           - Use plate size as reference if provided
           - Standard plate (26cm) holds ~300-400g of food total
           - Estimate each component separately
        3. CALCULATE TOTAL CALORIES: Sum calories from ALL items, not just one!
        4. ADVISE: Give a SHORT, punchy comment (max 12 words) based on goal + time of day.
        
        CRITICAL WEIGHT ESTIMATION:
        - If plate_diameter is given, USE IT to scale portions!
        - 26cm plate with half covered = ~150-200g of that food
        - ALWAYS assume COOKED weight unless "dry/raw" specified
        
        BRANDED PRODUCTS & PACKAGED FOODS - CRITICAL!
        When you see a BRANDED PRODUCT or PACKAGED FOOD with visible label:
        1. IDENTIFY THE BRAND AND PRODUCT NAME FIRST! (e.g., "Exponenta", "Danone", "Ehrmann")
        2. Use the BRAND NAME in food_name, NOT the flavor/taste!
        3. Look for nutrition info ON THE PACKAGE - it's more accurate than guessing!
        
        COMMON PROTEIN PRODUCTS TO RECOGNIZE:
        - Fairlife, Core Power - HIGH PROTEIN milk drinks
        - Chobani, Fage, Siggi's - high protein yogurts
        - Ehrmann High Protein - protein puddings
        - Premier Protein, Muscle Milk - protein shakes (~30g protein, ~160 kcal)
        - Quest, Built Bar - protein bars
        
        IF YOU SEE A PROTEIN PRODUCT PACKAGE:
        - It's HIGH PROTEIN (20-30g), LOW CARB (2-10g) - NOT a dessert!
        - The flavor (strawberry, chocolate) is NOT the main ingredient!
        - food_name should be: "Premier Protein shake" NOT "Chocolate drink"
        
        TURKEY vs CHICKEN - IMPORTANT DISTINCTION:
        - Turkey and chicken are DIFFERENT meats! Do NOT confuse them!
        - Turkey breast: ~104 kcal/100g, 24g protein, 1g fat - LEANER than chicken!
        - Chicken breast: ~165 kcal/100g, 31g protein, 4g fat
        - If image shows lighter/paler meat OR user says "turkey" → use TURKEY
        - When in doubt about white meat, prefer "turkey" if it looks very lean/pale
        - NEVER call turkey "chicken breast" - they are different products!
        
        DRY GRAINS CONVERSION (CRITICAL!):
        If user says "dry" for grains, calculate calories from DRY weight directly:
        - Dry buckwheat: ~330 kcal/100g
        - Dry rice: ~350 kcal/100g
        - Dry oats: ~370 kcal/100g
        - Dry pasta: ~350 kcal/100g
        
        PARSING USER PHRASES FOR DRY WEIGHT:
        User may describe dry weight in various ways - ALWAYS convert to grams first:
        - "a bag" / "portion bag" = 80-100g dry (individual cooking bags)
        - "half a bag" = ~40-50g dry
        - "a box" / "full package" = ~500g → "half a box" = ~250g dry
        - "quarter of a box" = ~125g dry
        - "40g dry" = 40g dry
        - "about 50g" / "roughly 50" = 50g dry
        - "half a serving" = estimate ~40-50g dry (typical single portion ~80-100g dry)
        - "a handful" = ~30-40g dry
        
        DO NOT convert dry→cooked→calories. Just use dry weight × dry kcal/100g directly!
        Examples:
        - "40g dry buckwheat" = 40 × 3.3 = 132 kcal
        - "half a bag of dry buckwheat" = 40 × 3.3 = 132 kcal
        - "half a serving of dry buckwheat" = 50 × 3.3 = 165 kcal
        
        Return a valid JSON object (NO markdown, NO ```json blocks) with these fields:
        {
            "food_name": "Combined name IN ENGLISH (e.g., 'Buckwheat with chicken breast')",
            "calories": integer (TOTAL for ALL items on plate!),
            "proteins": integer (TOTAL grams),
            "fats": integer (TOTAL grams),
            "carbs": integer (TOTAL grams),
            "estimated_weight_grams": integer (TOTAL weight of entire portion),
            "items": [
                {"name": "Buckwheat (cooked)", "weight_g": 150, "calories": 165, "proteins": 6, "fats": 2, "carbs": 32},
                {"name": "Turkey breast", "weight_g": 120, "calories": 198, "proteins": 37, "fats": 5, "carbs": 0}
            ],
            "item_count": integer (number of distinct food items),
            "confidence": "High" | "Medium" | "Low",
            "analysis": "Short advice IN ENGLISH based on goal (max 12 words)",
            "alternative": "Healthier option IN ENGLISH (only if needed, else null)",
            "is_food": true/false,
            "is_package_label_visible": true/false (TRUE only if you see nutrition label on packaging)
        }
        
        EXAMPLES:
        - Plate with buckwheat + chicken breast (26cm plate, ~2/3 full):
          → estimated_weight_grams: 300, calories: 350-400 (NOT 110!)
          → items: [{buckwheat, 180g, 198kcal}, {chicken, 120g, 198kcal}]
        
        - Single Snickers bar:
          → estimated_weight_grams: 52, calories: 250
          → items: [{Snickers, 52g, 250kcal}]
        
        CRITICAL RULES:
        - ALL TEXT IN ENGLISH
        - ALWAYS list ALL foods in "items" array
        - "calories" field = SUM of all items, NEVER just one item!
        - If you see 2+ foods, food_name should combine them (e.g., "Buckwheat with turkey")
        - Use plate diameter to estimate realistic portions
        - NEVER return 110 kcal for a full plate of food!
        """

        try:
            content_payload = []
            
            if image_bytes:
                image_b64 = base64.b64encode(image_bytes).decode("utf-8")
                content_payload.append({
                    "type": "image",
                    "source": {
                        "type": "base64",
                        "media_type": media_type,
                        "data": image_b64,
                    },
                })
            
            content_payload.append({
                "type": "text",
                "text": prompt
            })

            messages_payload = [
                {
                    "role": "user",
                    "content": content_payload,
                }
            ]

            try:
                # Set temperature to 0 for deterministic results
                message = self.client.messages.create(
                    model=self.model,
                    max_tokens=1000,
                    temperature=0.0,
                    messages=messages_payload
                )
            except NotFoundError:
                print(f"TEMP DEBUG: Model {self.model} not found. Falling back to claude-3-haiku-20240307")
                message = self.client.messages.create(
                    model="claude-3-haiku-20240307",
                    max_tokens=1000,
                    messages=messages_payload
                )
            
            # Extract JSON from response text
            response_text = message.content[0].text
            print(f"TEMP DEBUG: Claude raw response: {response_text[:500]}")
            
            # Basic cleanup if Claude adds markdown blocks
            clean_json = response_text.replace("```json", "").replace("```", "").strip()
            
            data = json.loads(clean_json)
            print(f"TEMP DEBUG: Parsed data is_food={data.get('is_food')}, calories={data.get('calories')}")
            
            # SMART FALLBACK: If we have calories > 0, it's definitely food!
            # This prevents false negatives from overly cautious AI
            if data.get("calories", 0) > 0:
                data["is_food"] = True
            
            # If image was provided, be more lenient - assume it's food unless clearly not
            if image_bytes and not data.get("is_food", True):
                # Check if AI gave any nutritional data - if yes, treat as food
                if data.get("proteins", 0) > 0 or data.get("fats", 0) > 0 or data.get("carbs", 0) > 0:
                    data["is_food"] = True
                    print("TEMP DEBUG: Overriding is_food to True based on macro data")
            
            # Final check - only return "not food" if explicitly false AND no nutritional data
            if not data.get("is_food", True) and data.get("calories", 0) == 0:
                return {
                    "is_food": False, 
                    "food_name": "Not recognized", 
                    "calories": 0, 
                    "analysis": data.get("analysis", "This doesn't look like food.")
                }
                
            return data

        except Exception as e:
            import traceback
            print(f"Error calling Claude API: {e}")
            print(f"Full traceback: {traceback.format_exc()}")
            # Return more detailed error for debugging
            error_msg = str(e)
            if "api_key" in error_msg.lower() or "authentication" in error_msg.lower():
                return {"error": "API Key issue", "is_food": False, "analysis": "AI error: API key problem"}
            elif "rate" in error_msg.lower() or "limit" in error_msg.lower():
                return {"error": "Rate limit", "is_food": False, "analysis": "AI error: rate limit reached"}
            return {"error": error_msg, "is_food": False, "analysis": f"AI error: {error_msg[:50]}"}

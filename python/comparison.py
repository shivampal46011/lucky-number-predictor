import pandas as pd
import os
import json

# Define the path to the CSV file relative to the project root
# Assuming the script is located in project_root/python/
project_root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
public_csv = os.path.join(project_root, 'public', 'csv', 'past_winning_results.csv')

def get_number_frequencies():
    """
    Reads lottery results from a CSV, calculates the frequency
    of each number in the 'threeBall' and 'fourBall' columns,
    and prints the result as a JSON string.
    """
    try:
        # Check if file exists before reading
        if not os.path.exists(public_csv):
            raise FileNotFoundError(f"Could not find past_winning_results.csv at {public_csv}")
        data = pd.read_csv(public_csv)
    except FileNotFoundError as e:
        # Output error as JSON so the API can potentially handle it
        print(json.dumps({"error": str(e)}))
        return
    except Exception as e:
        print(json.dumps({"error": f"Error reading CSV file: {e}"}))
        return

    # Ensure required columns exist
    required_columns = ['threeBall', 'fourBall']
    if not all(col in data.columns for col in required_columns):
        print(json.dumps({"error": f"CSV missing required columns: {required_columns}"}))
        return

    # --- Process threeBall numbers ---
    try:
        # Convert 'threeBall' column to string to handle numeric types correctly
        data['threeBall'] = data['threeBall'].astype(str)
        three_ball_counts = data['threeBall'].value_counts()
        three_ball_df = three_ball_counts.reset_index()
        three_ball_df.columns = ['number', 'frequency']
        three_ball_list = three_ball_df.to_dict('records')
    except Exception as e:
        print(json.dumps({"error": f"Error processing threeBall column: {e}"}))
        return

    # --- Process fourBall numbers ---
    try:
        # Convert 'fourBall' column to string to handle numeric types correctly
        data['fourBall'] = data['fourBall'].astype(str)
        four_ball_counts = data['fourBall'].value_counts()
        four_ball_df = four_ball_counts.reset_index()
        four_ball_df.columns = ['number', 'frequency']
        four_ball_list = four_ball_df.to_dict('records')
    except Exception as e:
        print(json.dumps({"error": f"Error processing fourBall column: {e}"}))
        return

    # --- Combine results and Convert to JSON ---
    combined_results = {
        "threeBallFrequencies": three_ball_list,
        "fourBallFrequencies": four_ball_list
    }

    # Remove wrapping in an array: output a JSON object directly
    json_data = json.dumps(combined_results)
    print(json_data)

if __name__ == '__main__':
    get_number_frequencies()

import json
import pandas as pd
import os
import sys

# Get the directory of the current script
script_dir = os.path.dirname(os.path.abspath(__file__))
# Navigate up one level to the project root
project_root = os.path.dirname(script_dir)
# Construct the path to the CSV file
public_csv = os.path.join(project_root, 'public', 'csv', 'past_winning_results.csv')


def extract_threeball(number, game=None):
    try:
        df = pd.read_csv(public_csv)
    except FileNotFoundError:
        return json.dumps({'error': f"CSV file not found at {public_csv}"})
    except Exception as e:
        return json.dumps({'error': f"Error reading CSV: {e}"})

    number = str(number)
    ball_column = 'threeBall'
    df[ball_column] = df[ball_column].astype(str)
    matching_rows = df[df[ball_column] == number]

    # If game is specified, filter now
    if game and not matching_rows.empty:
        matching_rows = matching_rows[matching_rows['game'] == game]

    if len(matching_rows) == 0:
        result = {
            'frequency': 0,
            'recentWins': []
        }
        return json.dumps(result)

    recent_wins = []
    for index, row in matching_rows.head(5).iterrows():
        recent_wins.append({
            'game': row['game'],
            'date': row['date']
        })

    frequency = len(matching_rows)

    result = {
        'frequency': frequency,
        'recentWins': recent_wins
    }

    return json.dumps(result)

if __name__ == '__main__':
    if len(sys.argv) < 2:
        print("Please provide the number as a command-line argument.")
    else:
        number = sys.argv[1]
        game = sys.argv[2] if len(sys.argv) > 2 else None
        extractValue = extract_threeball(number, game)
        print(extractValue)
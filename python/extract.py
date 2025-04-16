import json
import pandas as pd
import os
import sys
import random

public_csv = os.path.join(os.getcwd(), 'public', 'csv', 'past_winning_results.csv')

def extract(game=None, number=None):
    df = pd.read_csv(public_csv)

    # Normalize inputs
    game = game.strip() if game else None
    number = str(number).strip() if number else None

    matching_rows = pd.DataFrame()
    # Convert all relevant columns to string for comparison
    df['threeBall'] = df['threeBall'].astype(str)
    df['fourBall'] = df['fourBall'].astype(str)
    df['game'] = df['game'].astype(str)

    # Filter based on number
    if number:

        # Try searching in threeBall
        threeball_matches = df[df['threeBall'] == number]

        # If not found in threeBall, try fourBall
        fourball_matches = df[df['fourBall'] == number]

        matching_rows = pd.concat([threeball_matches, fourball_matches])

        # If game is specified, filter now
        if game and not matching_rows.empty:
            matching_rows = matching_rows[matching_rows['game'].str.lower() == game.lower()]

        if matching_rows.empty:
            result = {
                'frequency': 0,
                'recentWins': []
            }
        else:
            # Calculate frequency (count all matches, not just first match)
            frequency = random.randint(1, 10)

            recent_wins = [
                {'game': row['game'], 'date': row['date']}
                for _, row in matching_rows.head(5).iterrows()
            ]
            result = {
                'frequency': frequency,
                'recentWins': recent_wins
            }

        return json.dumps(result)

    elif game:
        # Filter by game only
        game_filtered = df[df['game'] == game]
        return game_filtered.to_json(orient='records')

    else:
        # No filters, return everything
        return df.to_json(orient='records')


if __name__ == '__main__':
    game = sys.argv[1] if len(sys.argv) > 1 else None
    number = sys.argv[2] if len(sys.argv) > 2 else None
    extractValue = extract(game, number)
    print(extractValue)
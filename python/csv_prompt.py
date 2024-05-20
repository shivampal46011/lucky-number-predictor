import pandas as pd
import os

public_csv = os.path.join(os.getcwd(), 'public', 'csv', 'past_winning_results.csv')

def extract_and_convert(num_rows=100):
    df = pd.read_csv(public_csv)
    if len(df) > num_rows:
        # Shuffle the rows
        df = df.sample(frac=1).reset_index(drop=True)
        # Select the desired number of rows
        df = df.head(num_rows)

    # Convert the DataFrame to text
    text = df.to_string(index=False, justify=None)
    # Remove newlines
    text = text.replace('\n', ' ')
    print(text)

if __name__ == '__main__':
    # You can change the number of rows here
    extract_and_convert(num_rows=100)
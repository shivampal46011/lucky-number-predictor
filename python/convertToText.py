import os
import pandas as pd

public_csv = os.path.join(os.getcwd(), 'public', 'csv', 'past_winning_results.csv')

def convertCsvToText():
    df = pd.read_csv(public_csv)

    # Convert the DataFrame to text
    text = df.to_string(index=False, justify=None)

    # Remove newlines
    text = text.replace('\n', ' ')

    # Print the text
    print(text)

if __name__ == '__main__':
    convertCsvToText()

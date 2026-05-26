import random

FILE_NAME = "nfc_west.txt"
TARGET_SIZE_MB = 100

WORDS = [
"ArizonaCardinals",
"LosAngelesRams",
"SanFrancisco49ers",
"SeattleSeahawks"
]

target_size = TARGET_SIZE_MB * 1024 * 1024

with open(FILE_NAME, "w", encoding="utf-8") as f:
    while f.tell() < target_size:
        word = random.choice(WORDS)
        f.write(word + " ")

print(f"Generated ~{TARGET_SIZE_MB}MB file with random words.")
const questionsDB = {
    truth: {
        easy: [
            "What's the most embarrassing thing you've ever worn?",
            "What's your biggest fear?",
            "What is your worst habit?",
            "What's the last lie you told?",
            "Who is your secret crush?",
            "What is the most childish thing you still do?",
            "Have you ever broken something and blamed someone else?",
            "What's your most embarrassing nickname?",
            "If you had to swap lives with someone in this room, who would it be?",
            "What is a secret you've never told anyone?"
        ],
        medium: [
            "What's the most illegal thing you've ever done?",
            "Have you ever snooped through someone else's phone?",
            "What's the worst date you've ever been on?",
            "Who in this room do you think would be the worst person to be trapped on a desert island with?",
            "What's the biggest mistake you've ever made?",
            "Have you ever pretended to like a gift you actually hated? What was it?",
            "If you could erase one past experience, what would it be?",
            "What's the most awkward romantic encounter you've had?",
            "What's the worst thing you've ever said to anyone?",
            "What's a bad habit you have that you consider a dealbreaker in others?"
        ],
        hard: [
            "If you were guaranteed to never get caught, who would you murder?",
            "What is your darkest secret?",
            "Who in this room are you the most jealous of?",
            "What is the most shameful thing you've done for attention?",
            "What's the worst thing you've ever lied about to get out of trouble?",
            "What do you honestly think of the person entirely to your right?",
            "Have you ever felt attracted to a friend's partner?",
            "What is the most hurtful rumor you've ever started or spread?",
            "If you had to delete one person from your life completely, who would it be?",
            "What is your deepest regret in life so far?"
        ]
    },
    dare: {
        easy: [
            "Do 10 pushups.",
            "Spin around 10 times and try to walk in a straight line.",
            "Let someone in the group style your hair.",
            "Talk in an accent (chosen by the group) for the next 3 rounds.",
            "Do your best impression of a baby being born.",
            "Attempt to juggle 3 items of the group's choosing.",
            "Hold a plank for 30 seconds.",
            "Sing the chorus of your favorite song loudly.",
            "Let the group give you a new nickname that you must use for the rest of the game.",
            "Do your best chicken dance outside for 1 minute."
        ],
        medium: [
            "Let someone draw on your face with a pen.",
            "Eat a spoonful of a condiment chosen by the group (e.g., mustard, hot sauce).",
            "Send a random emoji to the 5th person in your contacts.",
            "Let the group look through your phone's photo gallery for 1 minute.",
            "Call a friend and sing them \"Happy Birthday\" even if it's not their birthday.",
            "Post a silly picture of yourself on social media right now.",
            "Do an interpretive dance to a song chosen by the group.",
            "Bite into a lemon slice. No making a sour face!",
            "Let another player write a status on your social media.",
            "Speak only in whispers for the next 4 rounds."
        ],
        hard: [
            "Eat a spoonful of hot sauce.",
            "Let the group read your last 3 text messages out loud.",
            "Call your crush and tell them a joke.",
            "Do 50 pushups.",
            "Let the group blindfold you and feed you something from the fridge.",
            "Give your phone to another player and let them send one text message to anyone.",
            "Call a random number and try to keep them on the phone for 2 minutes.",
            "Crack an egg on your head.",
            "Go outside and yell \"I love Truth or Dare!\" as loud as you can.",
            "Let the person to your left wax a strip of hair off your body."
        ]
    }
};

// Flatten mix option
questionsDB.truth.mix = [...questionsDB.truth.easy, ...questionsDB.truth.medium, ...questionsDB.truth.hard];
questionsDB.dare.mix = [...questionsDB.dare.easy, ...questionsDB.dare.medium, ...questionsDB.dare.hard];

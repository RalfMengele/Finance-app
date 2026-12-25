"""What the model knows before the user has corrected anything.

DEFAULT_BUCKETS are created by the database migration. The key stays the same when the user
renames a bucket. MCCs are merchant category codes (ISO 18245).
"""

DEFAULT_BUCKETS = {
    "groceries": "Groceries",
    "eating_out": "Eating out",
    "housing": "Housing",
    "utilities": "Utilities and internet",
    "transport": "Transport",
    "health": "Health and care",
    "insurance": "Insurance",
    "shopping": "Shopping",
    "leisure": "Leisure",
    "subscriptions": "Subscriptions",
    "holidays": "Holidays",
    "gifts": "Gifts",
}

MCCS = {
    "groceries": "5411 5422 5441 5451 5462 5499 5921",
    "eating_out": "5811 5812 5813 5814",
    "housing": "6513 1520 1711 1731 1740 1750 1761 1771 1799 5200 5211 5231 5251 5261",
    "utilities": "4812 4814 4821 4899 4900",
    "transport": "4011 4111 4112 4121 4131 4784 4789 5172 5511 5532 5533 5541 5542 5552 7512 7523 7531 7534 7538 7542 7549",
    "health": "5912 5975 5976 5977 7230 7297 7298 8011 8021 8031 8041 8042 8043 8049 8050 8062 8071 8099",
    "insurance": "5960 6300",
    "shopping": (
        "5045 5065 5094 5131 5137 5139 5192 5300 5309 5310 5311 5331 5399 5611 5621 5631 5641 5651 5655 5661 5681 "
        "5691 5697 5698 5699 5712 5713 5714 5718 5719 5722 5732 5734 5931 5932 5940 5941 5942 5943 5944 5945 5946 "
        "5948 5949 5964 5969 5970 5995"
    ),
    "leisure": (
        "5733 5735 5971 5994 7032 7829 7832 7841 7911 7922 7929 7932 7933 7941 7991 7992 7993 7994 7996 7997 7998 7999"
    ),
    "subscriptions": "5815 5816 5817 5818 5968",
    "holidays": "4411 4511 4722 4723 7011 7012 7033 7513 7519",
    "gifts": "5947 5992 8398",
}
# Every large airline, car rental company and hotel chain has its own code.
MCC_RANGES = {"holidays": [range(3000, 3303), range(3351, 3442), range(3501, 4000)]}

WORDS = {
    "groceries": (
        "rewe, edeka, lidl, aldi, aldi sued, penny, netto marken discount, kaufland, denns biomarkt, alnatura, "
        "supermarkt, lebensmittel, bäckerei, metzgerei, wochenmarkt, getränkemarkt"
    ),
    "eating_out": (
        "restaurant, café, coffee, imbiss, pizzeria, burger, mcdonalds, starbucks, lieferando, wolt, uber eats, "
        "kantine, bistro, eisdiele, döner, sushi"
    ),
    "housing": "miete, kaltmiete, warmmiete, miete wohnung, hausgeld, nebenkosten, hausverwaltung, kaution, baumarkt, rent",
    "utilities": (
        "strom, gas abschlag, stadtwerke, energie, wasser abwasser, internet, telekom, vodafone, telefonica o2, "
        "mobilfunk, rundfunk ard zdf dradio, rundfunkbeitrag, handyvertrag"
    ),
    "transport": (
        "deutsche bahn, db vertrieb, deutschlandticket, verkehrsbetriebe, tankstelle, aral, shell, esso, jet, taxi, "
        "uber trip, parkhaus, parken, autowerkstatt, kfz steuer, fahrrad"
    ),
    "health": "apotheke, dm drogerie markt, rossmann, zahnarzt, arztpraxis, physiotherapie, friseur, optiker, kosmetik",
    "insurance": (
        "versicherung, krankenversicherung, haftpflicht, hausratversicherung, kfz versicherung, "
        "berufsunfähigkeit, allianz, huk coburg, ergo, axa, beitrag versicherung"
    ),
    "shopping": (
        "amazon, amzn mktp, zalando, ikea, media markt, saturn, otto, ebay, h m, zara, c a, decathlon, kaufhaus, "
        "elektronik, möbel, kleidung, schuhe"
    ),
    "leisure": (
        "kino, konzert, theater, museum, eventim ticket, fitnessstudio, fitness, schwimmbad, sportverein, "
        "mitgliedsbeitrag verein, steam games, nintendo, playstation, kletterhalle, zoo"
    ),
    "subscriptions": (
        "netflix, spotify, disney plus, amazon prime, audible, youtube premium, apple com bill, google one, "
        "dazn, icloud, abo, abonnement, zeitung abo, openai chatgpt, microsoft 365, adobe"
    ),
    "holidays": (
        "booking com, airbnb, hotel, hostel, ferienwohnung, lufthansa, ryanair, eurowings, easyjet, reisebüro, "
        "flug, urlaub, reise, tui, check24 reise, mietwagen"
    ),
    "gifts": "geschenk, blumen, florist, spende, geburtstag, hochzeit",
}

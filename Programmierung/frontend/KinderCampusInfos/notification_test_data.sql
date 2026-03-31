-- ⚠️ IMPORTANT: Replace 'YOUR_USER_ID_HERE' with your actual Supabase User ID!
-- You can find this ID in the Supabase Dashboard -> Authentication -> Users column.

INSERT INTO notifications (user_id, type, title, message, data, is_read)
VALUES
  (
    '4c135b18-a596-49ae-9954-166bbb5fe3d8',
    'new_info',
    'Sommerfest 2024',
    'Wir laden herzlich zum diesjährigen Sommerfest ein! Start ist um 14 Uhr.',
    '{"news_id": "1001"}',
    false
  ),
  (
    '4c135b18-a596-49ae-9954-166bbb5fe3d8',
    'meal_plan_update',
    'Speiseplan KW 24',
    'Der neue Speiseplan für nächste Woche ist online verfügbar.',
    '{"meal_id": "2002"}',
    false
  ),
  (
    '4c135b18-a596-49ae-9954-166bbb5fe3d8',
    'event_cancelled',
    'Wandausflug abgesagt',
    'Leider muss der Ausflug morgen wegen Unwetter entfallen.',
    '{"event_id": "3003"}',
    false
  ),
  (
    '4c135b18-a596-49ae-9954-166bbb5fe3d8',
    'new_event',
    'Elternabend',
    'Nicht vergessen: Morgen ist Elternabend in der Bärengruppe.',
    '{"event_id": "4004"}',
    false
  ),
  (
    '4c135b18-a596-49ae-9954-166bbb5fe3d8',
    'new_info',
    'Schließtag Erinnerung',
    'Am kommenden Freitag bleibt die Einrichtung wegen Fortbildung geschlossen.',
    '{"news_id": "1002"}',
    false
  );

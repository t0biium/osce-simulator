# OSCE Simulator

Practise OSCE stations by speaking or typing to a simulated patient: 99 stations in Neurology, OB & GYN and Primary Care.
No account, no AI and no installation needed.

**Start:** open `index.html` in Microsoft Edge or Chrome.

- **Station:** reading time, conversation, findings and tests on request, examiner's questions, marked feedback
- **Three patients per station:** open a station again and the next patient has the same condition, but another story, findings and results
- **Find a topic:** search by condition; diagnoses stay hidden until you show them
- **Circuit:** four random stations in a row, feedback at the end
- **Practise with a friend:** role-play script with checklist and clock
- **Prompt for your own AI:** optional, for people who already use an AI voice mode

## Good to know

- Patients answer from a written script. They recognise many ways of asking, but not every sentence. If a question is unclear, the site suggests similar ones. You can correct the checklist yourself.
- Station times, marks and topics are estimates, not official exam material. All patients are invented.
- For exam practice only, not for real medical decisions.
- Scores stay in your own browser. If you use the microphone, Edge or Chrome sends your speech to its own online service to turn it into text.

## For editing

Stations are in `stations-*.js`, the second and third patient of each station in `patients-*.js` (written as differences to the first, put together by `patients.js`), the conversation logic in `engine.js` (with a small word table in `model.js`), the screens in `app.js`.
After a change, run `node test.js`. To try a conversation: `node test.js p1 "What brings you here?" "Do you smoke?"`

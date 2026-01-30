const {
  RequestHandler,
  getRequestType,
  getIntentName
} = require('ask-sdk-core');

const HelpHandler = {
  canHandle(handlerInput) {
    return getRequestType(handlerInput.requestEnvelope) === 'IntentRequest'
      && (getIntentName(handlerInput.requestEnvelope) === 'AMAZON.HelpIntent'
      || getIntentName(handlerInput.requestEnvelope) === 'HelpIntent');
  },
  handle(handlerInput) {
    const { responseBuilder } = handlerInput;
    const speech = 'Add items like "add milk" or "add eggs and bread". Read your list with "what\'s on my list". Remove items with "remove milk". Clear your list with "clear my list".';

    return responseBuilder
      .speak(speech)
      .reprompt(speech)
      .getResponse();
  }
};

module.exports = HelpHandler;

const {
  ErrorHandler
} = require('ask-sdk-core');

const CustomErrorHandler = {
  canHandle() {
    return true;
  },
  handle(handlerInput, error) {
    console.error(`Error handled: ${error.message}`);
    console.error(error.stack);

    return handlerInput.responseBuilder
      .speak('Sorry, something went wrong. Try again.')
      .getResponse();
  }
};

module.exports = CustomErrorHandler;

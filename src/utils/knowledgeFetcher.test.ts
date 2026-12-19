import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isConversationalPrompt,
  isRelevantWikiHit,
  stripQuestionNoise,
} from './knowledgeFetcher';

test('isConversationalPrompt blocks casual chat phrases', () => {
  assert.equal(isConversationalPrompt('ami ki korbo'), true);
  assert.equal(isConversationalPrompt('hi'), true);
  assert.equal(isConversationalPrompt('তুমি কে?'), true);
  assert.equal(isConversationalPrompt('ব্ল্যাক হোল কীভাবে কাজ করে?'), false);
});

test('stripQuestionNoise removes Bengali and English filler words', () => {
  assert.equal(stripQuestionNoise('রামধনু কীভাবে তৈরি হয়?'), 'রামধনু');
  assert.equal(stripQuestionNoise('How does water cycle work?'), 'water cycle');
});

test('isRelevantWikiHit rejects unrelated actor and mosque results', () => {
  assert.equal(isRelevantWikiHit('ami ki korbo', 'Niloy Alamgir', 'Bangladeshi actor'), false);
  assert.equal(
    isRelevantWikiHit('h2o ki', 'নাইট্রাস অ্যাসিড', 'নাইট্রাস অ্যাসিড একটি দুর্বল অ্যাসিড'),
    false
  );
  assert.equal(
    isRelevantWikiHit('bus kivabe chole', 'তুও কোতো নান আম্পেক মসজিদ', 'একটি প্রাচীন মসজিদ'),
    false
  );
});

test('isRelevantWikiHit accepts genuinely matching science articles', () => {
  assert.equal(isRelevantWikiHit('রংধনু কীভাবে তৈরি হয়?', 'রংধনু', 'রংধনু হলো আলোর বিচ্ছুরণ'), true);
  assert.equal(isRelevantWikiHit('black hole', 'Black hole', 'A black hole is a region of spacetime'), true);
  assert.equal(isRelevantWikiHit('পানি কী?', 'পানি', 'পানি একটি অজৈব যৌগ'), true);
});

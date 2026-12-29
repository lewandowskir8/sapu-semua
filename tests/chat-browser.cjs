// Reuse the game's existing two-tab local relay and player setup.
const assert=require('node:assert/strict');
module.exports=async function checkChat(host,guest){
 const button='.ll-chat-button',panel='dialog.ll-chat[open]';
 await guest.locator(button).click();
 const input=guest.locator(panel+' input');
 await input.fill('Hello geng!');
 await input.press('Enter');
 await host.locator(button).filter({hasText:'Chat 1'}).waitFor({timeout:6000});
 await host.locator(button).click();
 const log=host.locator(panel+' .lc-log');
 await log.getByText('Hello geng!',{exact:false}).waitFor();
 assert(await log.locator('time').innerText());
 assert(await log.locator('img').getAttribute('src'));
 await input.fill('Draft');
 await host.locator(panel+' .lc-quick').getByText('Aiyo!',{exact:true}).click();
 await guest.locator(panel+' .lc-log').getByText('Aiyo!',{exact:false}).waitFor();
 assert.equal(await input.inputValue(),'Draft');
 for(const page of [host,guest]){
  assert(await page.locator(panel).evaluate(el=>el.getBoundingClientRect().right<=innerWidth));
  await page.locator(panel+' .lc-top button').click();
  assert.equal(await page.locator(button).innerText(),'Chat');
 }
};

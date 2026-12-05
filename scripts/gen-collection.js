const fs=require('fs');
function req(name,method,path,expected,opt={}){
  const url=`{{baseUrl}}${path}`;
  const h=[{key:'Content-Type',value:'application/json'}];
  if(opt.auth) h.push({key:'Authorization',value:'Bearer {{token}}'});
  if(opt.hub) h.push({key:'X-Hub-Key',value:'{{hubKey}}'});
  let pre='';
  if(opt.pre) pre=opt.pre;
  return {name,request:{method,header:h,url,body:opt.body?{mode:'raw',raw:JSON.stringify(opt.body)}:undefined},event:[...(pre?[{listen:'prerequest',script:{type:'text/javascript',exec:[pre]}}]:[]),{listen:'test',script:{type:'text/javascript',exec:[`pm.test("status is ${expected}",()=>{pm.response.to.have.status(${expected});});`,...(opt.save||[])]}}]};
}
const S='pm.collectionVariables.set("schoolId","PM"+Date.now().toString().slice(-6));';
const S2='pm.collectionVariables.set("schoolId2","PM2"+Date.now().toString().slice(-6));';
const S3='pm.collectionVariables.set("schoolId3","PM3"+Date.now().toString().slice(-6));';
const items=[
 req('01-Health','GET','/health',200),
 req('02-GameInfo','GET','/game-info',200),
 req('03-Unknown-404','GET','/nope',404),
 req('04-Results-NoKey','GET','/results',401),
 req('05-Results-WithKey','GET','/results',200,{hub:true}),
 req('06-Results-BadSince','GET','/results?since=bad',400,{hub:true}),
 req('07-Results-WithSince','GET','/results?since=2020-01-01T00:00:00.000Z',200,{hub:true}),
 req('08-Register-Valid','POST','/auth/register',201,{pre:S,body:{school_id:'{{schoolId}}',password:'Strong123',full_name:'Postman User',email:'pm@test.com',role:'ADMIN'},save:[`const j=pm.response.json(); if(j.user) pm.collectionVariables.set("userId",String(j.user.user_id));`]}),
 req('09-Register-Duplicate','POST','/auth/register',409,{body:{school_id:'{{schoolId}}',password:'Strong123',full_name:'Postman User',email:'pm@test.com'}}),
 req('10-Register-Weak','POST','/auth/register',400,{body:{school_id:'{{schoolId}}',password:'weak',full_name:'Weak',email:'w@test.com'}}),
 req('11-Register-Missing','POST','/auth/register',400,{body:{school_id:'{{schoolId}}',password:'Strong123',full_name:'No Email'}}),
 req('12-Register-Role-Forced-Player','POST','/auth/register',201,{pre:S2,body:{school_id:'{{schoolId2}}',password:'Strong123',full_name:'Role Test',email:'role@test.com',role:'ADMIN'},save:[`const j=pm.response.json(); pm.test("role is PLAYER",()=>{pm.expect(j.user.role).to.eql("PLAYER");});`]}),
 req('13-Login-Valid','POST','/auth/login',200,{body:{school_id:'{{schoolId}}',password:'Strong123'},save:[`const j=pm.response.json(); if(j.token) pm.collectionVariables.set("token",j.token);`]}),
 req('14-Login-WrongPass','POST','/auth/login',401,{body:{school_id:'{{schoolId}}',password:'Wrong123'}}),
 req('15-Login-Unknown','POST','/auth/login',401,{body:{school_id:'NOPE999',password:'Wrong123'}}),
 req('16-Me-WithToken','GET','/auth/me',200,{auth:true}),
 req('17-Me-NoToken','GET','/auth/me',401),
 req('18-Me-BadToken','GET','/auth/me',401,{auth:true,pre:'pm.collectionVariables.set("token","bad.token.here");'}),
 req('19-Login-Again-ForToken','POST','/auth/login',200,{body:{school_id:'{{schoolId}}',password:'Strong123'},save:[`const j=pm.response.json(); if(j.token) pm.collectionVariables.set("token",j.token);`]}),
 req('20-Users-List-AsPlayer','GET','/users',403,{auth:true}),
 req('21-Users-GetSelf','GET','/users/{{userId}}',200,{auth:true}),
 req('22-Users-Delete-AsPlayer','DELETE','/users/1',403,{auth:true}),
 req('23-Users-PatchRole-AsPlayer','PATCH','/users/1/role',403,{auth:true,body:{role:'ADMIN'}}),
 req('24-QS-List-AsPlayer','GET','/question-sets',403,{auth:true}),
 req('25-QS-Create-AsPlayer','POST','/question-sets',403,{auth:true,body:{title:'X',category:'general'}}),
 req('26-QS-GetOne-AsPlayer','GET','/question-sets/1',403,{auth:true}),
 req('27-QS-GetInvalid-AsPlayer','GET','/question-sets/abc',403,{auth:true}),
 req('28-QS-NoToken','GET','/question-sets',401),
 req('29-QS-Update-AsPlayer','PUT','/question-sets/1',403,{auth:true,body:{title:'Y'}}),
 req('30-QS-Delete-AsPlayer','DELETE','/question-sets/1',403,{auth:true}),
 req('31-QS-AddQuestion-AsPlayer','POST','/question-sets/1/questions',403,{auth:true,body:{question_text:'Q?',question_type:'MULTIPLE_CHOICE',options:['A','B'],correct_answer:'A'}}),
 req('32-Sessions-List-AsPlayer','GET','/sessions',403,{auth:true}),
 req('33-Sessions-Create-AsPlayer','POST','/sessions',403,{auth:true,body:{set_id:1}}),
 req('34-Sessions-GetOne-AsPlayer','GET','/sessions/123456',403,{auth:true}),
 req('35-Sessions-GetInvalid-AsPlayer','GET','/sessions/abc',403,{auth:true}),
 req('36-Sessions-Join-BadCode','POST','/sessions/abc/players',400,{auth:true,body:{display_name:'Tester'}}),
 req('37-Sessions-Join-NotFound','POST','/sessions/999999/players',404,{auth:true,body:{display_name:'Tester'}}),
 req('38-Sessions-Join-NoName','POST','/sessions/999999/players',400,{auth:true,body:{}}),
 req('39-Sessions-ListPlayers-AsPlayer','GET','/sessions/123456/players',403,{auth:true}),
 req('40-Sessions-Start-AsPlayer','POST','/sessions/123456/start',403,{auth:true}),
 req('41-Sessions-Close-AsPlayer','POST','/sessions/123456/close',403,{auth:true}),
 req('42-Sessions-Patch-AsPlayer','PATCH','/sessions/123456',403,{auth:true,body:{status:'CLOSED'}}),
 req('43-Register-MissingEmail','POST','/auth/register',400,{pre:S3,body:{school_id:'{{schoolId3}}',password:'Strong123',full_name:'No Email 2'}}),
 req('44-QS-List-NoToken2','GET','/question-sets',401),
 req('45-Health-Again','GET','/health',200),
];
const col={info:{name:'G1 Nightshift - Week 11',schema:'https://schema.getpostman.com/json/collection/v2.1.0/collection.json'},variable:[{key:'baseUrl',value:''},{key:'hubKey',value:''},{key:'token',value:''},{key:'schoolId',value:''},{key:'schoolId2',value:''},{key:'schoolId3',value:''},{key:'userId',value:''}],item:items};
fs.writeFileSync('postman/G1_Nightshift_Week11.postman_collection.json',JSON.stringify(col,null,2));
console.log('wrote',items.length,'requests');


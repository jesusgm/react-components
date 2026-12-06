import{n as e}from"./rolldown-runtime-Dxh6kD9_.js";import{n as t}from"./iframe-BrGn1HfC.js";import{t as n}from"./jsx-runtime-79pquQbj.js";import{n as r,t as i}from"./code-hightlighter-n-mkIzdF.js";var a,o,s,c,l,u,d,f;function p(){return(p=e((()=>{t(),r(),a=n(),o={title:`Code Hightlighter`},s=`
  let three = 1 + 2; // This is a comment
  /*
    this is a multiline content
  */

  export const javascript = () => (
    <div>
      <h2>Code Hightlighter javascript</h2>
      <CodeHghtr lang="javascript">
        {javascriptcontent}
      </CodeHghtr>
    </div>
  );

`,c=()=>(0,a.jsxs)(`div`,{children:[(0,a.jsx)(`h2`,{children:`Code Hightlighter javascript`}),(0,a.jsx)(i,{lang:`javascript`,children:s})]}),l=`
  #!/bin/bash

  ###### CONFIG
  ACCEPTED_HOSTS="/root/.hag_accepted.conf"
  BE_VERBOSE=false

  if [ "$UID" -ne 0 ]
  then
  echo "Superuser rights required"
  exit 2
  fi
`,u=()=>(0,a.jsxs)(`div`,{children:[(0,a.jsx)(`h2`,{children:`Code Hightlighter bash`}),(0,a.jsx)(i,{lang:`bash`,children:l})]}),d=` 
  CREATE TABLE "topic" ( 
    "id" serial NOT NULL PRIMARY KEY, 
    "forum_id" integer NOT NULL, 
    "subject" varchar(255) NOT NULL 
  ); 
    
  ALTER TABLE "topic"
  ADD CONSTRAINT forum_id FOREIGN KEY ("forum_id") 
  REFERENCES "forum" ("id"); -- 

  Initials insert into "topic" ("forum_id", "subject") values (2,'D''artagnian'); 
`,f=()=>(0,a.jsxs)(`div`,{children:[(0,a.jsx)(`h2`,{children:`SQL`}),(0,a.jsx)(i,{lang:`sql`,children:d})]})})))()}p();export{u as Bash,o as default,c as javascript,f as sql};
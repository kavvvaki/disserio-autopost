// Portuguese (Brazil). Machine translation checked by rules; made by tools/translate.mjs.
export default {
 "S": {
  "name": "Bots",
  "nav_build": "Construtor",
  "nav_help": "Bot pronto para você",
  "t_home": "Construtor de bots para Telegram sem código: fluxo, teste de chat ao vivo, código pronto | DISSERIO",
  "d_home": "Crie o fluxo de um bot no Telegram com passos e botões, teste-o em um chat na própria página e baixe o código pronto em Python (aiogram 3) ou para Cloudflare Workers. Sem cadastro, sem necessidade de token.",
  "h1": "Um fluxo de bot — do diagrama ao código funcional",
  "lead": "Passos, botões e perguntas formam um diagrama, e o bot à direita responde exatamente como faria no Telegram. Assim que estiver conferido, baixe o código e execute com seu próprio token.",
  "tpl": "Modelo",
  "tpl_book": "Agendamento de consultas",
  "tpl_faq": "FAQ da loja",
  "tpl_lead": "Captura de leads",
  "tpl_empty": "Vazio",
  "scheme": "Diagrama",
  "step": "Passo",
  "add": "Adicionar passo",
  "del_": "Excluir passo",
  "title_": "Nome do passo",
  "text": "Mensagem do bot",
  "text_h": "Insira as respostas: {name}",
  "btns": "Botões",
  "add_btn": "Botão",
  "to": "vai para",
  "none": "— nenhum lugar —",
  "kind": "Após a mensagem",
  "k_btn": "Botões",
  "k_in": "Aguardar resposta em texto",
  "var": "Salvar a resposta como",
  "next": "Depois, ir para",
  "notify": "Enviar um lead para o administrador (todas as respostas salvas)",
  "chat": "Teste de chat",
  "restart": "Reiniciar",
  "say": "Digite uma mensagem…",
  "send": "Enviar",
  "admin": "O administrador receberá um lead",
  "issues": "Verificação do fluxo",
  "ok_all": "Sem erros — o fluxo está pronto para rodar",
  "i_start": "sem passo inicial",
  "i_empty": "mensagem vazia",
  "i_label": "botão sem rótulo",
  "i_link": "link para um passo inexistente",
  "i_long": "rótulo do botão com mais de 64 caracteres",
  "i_var": "nome da variável: letras latinas, dígitos e _",
  "i_both": "botões e entrada de texto ao mesmo tempo — escolha apenas um",
  "i_orphan": "o passo não pode ser alcançado",
  "exp": "Baixar",
  "exp_json": "Fluxo (.json)",
  "exp_py": "bot.py (aiogram 3)",
  "exp_js": "worker.js (Cloudflare)",
  "imp": "Abrir um fluxo",
  "run_h": "Como rodar",
  "run1": "Crie um bot com o @BotFather e copie o token. Não o envie para ninguém — nem para cá.",
  "run2": "Python: pip install aiogram, depois BOT_TOKEN=… python bot.py. Para leads, defina ADMIN_CHAT_ID como seu chat id.",
  "run3": "Cloudflare Workers: um KV namespace vinculado como STATE, um segredo BOT_TOKEN, wrangler deploy e depois setWebhook com secret_token.",
  "local": "O fluxo é armazenado neste navegador. Nenhum token de bot é necessário ou inserido aqui: o código roda no seu lado.",
  "help_h": "Precisa de um bot com pagamentos, CRM ou catálogo?",
  "help_p": "Criamos bots e mini apps para o seu trabalho: agendamento, catálogo, pagamentos, link com planilha ou CRM. Descreva a tarefa para um orçamento.",
  "help_ph": "O que o bot deve fazer e onde",
  "related": "Mais da DISSERIO",
  "rel_auto": "Automação de processos",
  "rel_soft": "Desenvolvimento de software",
  "rel_post": "Planejador de postagens"
 },
 "TEMPLATES": {
  "book": {
   "name": "Agendamento de consultas",
   "start": "hi",
   "steps": {
    "hi": {
     "title": "Boas-vindas",
     "text": "Olá! Este é o bot do estúdio Mint. Como podemos ajudar?",
     "buttons": [
      {
       "label": "Agendar visita",
       "to": "name"
      },
      {
       "label": "Preços",
       "to": "price"
      },
      {
       "label": "Endereço e horários",
       "to": "addr"
      }
     ]
    },
    "price": {
     "title": "Preços",
     "text": "Corte de cabelo — consulte o profissional. Coloração — depende do comprimento do cabelo. Escreva para nós e o administrador passará um orçamento exato.",
     "buttons": [
      {
       "label": "Agendar visita",
       "to": "name"
      },
      {
       "label": "Voltar",
       "to": "hi"
      }
     ]
    },
    "addr": {
     "title": "Endereço",
     "text": "Exemplo de endereço: Rua Abay, 10. Aberto diariamente das 10:00 às 20:00.",
     "buttons": [
      {
       "label": "Voltar",
       "to": "hi"
      }
     ]
    },
    "name": {
     "title": "Nome",
     "text": "Qual é o seu nome?",
     "buttons": [],
     "input": {
      "var": "name",
      "next": "phone"
     }
    },
    "phone": {
     "title": "Telefone",
     "text": "{name}, por favor, deixe um número de telefone para confirmar o agendamento.",
     "buttons": [],
     "input": {
      "var": "phone",
      "next": "time"
     }
    },
    "time": {
     "title": "Horário",
     "text": "Qual horário seria melhor para você? Por exemplo: amanhã depois das 18:00.",
     "buttons": [],
     "input": {
      "var": "time",
      "next": "done"
     }
    },
    "done": {
     "title": "Concluído",
     "text": "Obrigado, {name}! O administrador ligará para {phone} para confirmar o horário: {time}.",
     "buttons": [
      {
       "label": "Recomeçar",
       "to": "hi"
      }
     ],
     "notify": true
    }
   }
  },
  "faq": {
   "name": "FAQ da loja",
   "start": "hi",
   "steps": {
    "hi": {
     "title": "FAQ da loja",
     "text": "Olá! Escolha uma pergunta:\n\nExemplo de termos — substitua pelos seus.",
     "buttons": [
      {
       "label": "Entrega",
       "to": "q0"
      },
      {
       "label": "Pagamento",
       "to": "q1"
      },
      {
       "label": "Devoluções",
       "to": "q2"
      }
     ]
    },
    "q0": {
     "title": "Entrega",
     "text": "Entrega na cidade em 1–2 dias, para todo o país — via transportadora. O custo é mostrado no checkout.",
     "buttons": [
      {
       "label": "Voltar",
       "to": "hi"
      }
     ]
    },
    "q1": {
     "title": "Pagamento",
     "text": "Aceitamos cartões e transferências bancárias. O recibo é enviado por e-mail ou mensageiro.",
     "buttons": [
      {
       "label": "Voltar",
       "to": "hi"
      }
     ]
    },
    "q2": {
     "title": "Devoluções",
     "text": "Itens em condições originais e embalagem podem ser devolvidos em até 14 dias.",
     "buttons": [
      {
       "label": "Voltar",
       "to": "hi"
      }
     ]
    }
   }
  },
  "lead": {
   "name": "Captura de leads",
   "start": "hi",
   "steps": {
    "hi": {
     "title": "Captura de leads",
     "text": "Olá! Conte-nos brevemente sobre sua tarefa — nós a passaremos para um especialista.",
     "buttons": [
      {
       "label": "Deixar um pedido",
       "to": "task"
      }
     ]
    },
    "task": {
     "title": "Deixar um pedido",
     "text": "Descreva a tarefa em uma única mensagem.",
     "buttons": [],
     "input": {
      "var": "task",
      "next": "contact"
     }
    },
    "contact": {
     "title": "contact",
     "text": "Obrigado! Como podemos entrar em contato com você — telefone ou Telegram?",
     "buttons": [],
     "input": {
      "var": "contact",
      "next": "done"
     }
    },
    "done": {
     "title": "✓",
     "text": "Pedido recebido. Responderemos a {contact} durante o horário comercial.",
     "buttons": [],
     "notify": true
    }
   }
  }
 }
};

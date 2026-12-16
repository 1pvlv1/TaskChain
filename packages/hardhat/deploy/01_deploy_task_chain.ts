import { deployScript, artifacts } from "../rocketh/deploy.js";

export default deployScript(
  async env => {
    const { deployer } = env.namedAccounts;

    await env.deploy("TaskChain", {
      account: deployer,
      artifact: artifacts.TaskChain,
      args: [],
    });
  },
  {
    tags: ["TaskChain"],
  },
);

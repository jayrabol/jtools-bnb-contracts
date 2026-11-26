// SPDX-License-Identifier: MIT
pragma solidity 0.8.28;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import {ERC20Burnable} from "@openzeppelin/contracts/token/ERC20/extensions/ERC20Burnable.sol";

/// @notice Fixed-supply ERC20 whose holders can burn their own tokens. No owner, no admin role.
/// @dev No immutables, so every token of this template has the same runtime bytecode.
contract BurnableToken is ERC20Burnable {
    uint8 private _decimals;

    constructor(string memory name_, string memory symbol_, uint8 decimals_, uint256 supply_, address initialHolder)
        ERC20(name_, symbol_)
    {
        _decimals = decimals_;
        _mint(initialHolder, supply_);
    }

    function decimals() public view override returns (uint8) {
        return _decimals;
    }
}

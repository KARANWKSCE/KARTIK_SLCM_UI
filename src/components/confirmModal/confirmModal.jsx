import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PropTypes from 'prop-types';

const ConfirmModal = ({ isOpen, onClose }) => {
    const [isChecked, setIsChecked] = useState(false);
    const navigate = useNavigate();

    if (!isOpen) {
        return null;
    }

    const handleAccept = () => {
        if (isChecked) {
            onClose();
        }
    };

    const handleCancel = () => {
        navigate(-1);
    };

    const modalOverlayStyle = {
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        backgroundColor: 'rgba(169, 169, 169, 0.8)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1000
    };

    const modalContentStyle = {
        width: '70%',
        backgroundColor: '#29764a', 
        padding: '20px',
        borderRadius: '8px',
        boxShadow: '0 2px 10px rgba(0, 0, 0, 0.1)',
        lineHeight: '1.6',
        textAlign: 'left',
        border: '2px solid white',
        
    };

    const checkboxContainerStyle = {
        margin: '20px 0'
    };

    const modalButtonsStyle = {
        display: 'flex',
        justifyContent: 'center',
        gap: '20px'
    };

    return (
        <div style={modalOverlayStyle}>
            <div style={modalContentStyle}>
                <p> <b> <h4>FOR REFERENCE ONLY -</h4> data not intended to be a legal representation of facilities and real property, Information herein is planning level accuracy and are approximate locations, requiring verification by hand and/or field tools </b></p>
                <br/>
                <h3>CONFIDENTIAL: CRITICAL ENERGY INFRASTRUCTURE INFORMATION-</h3>
                <p><b>Date contains information related to Southern California Edison Company's electric transmission /distribution system. It is classified as Critical Energy Infrastructure Information as defined in 18 code of Federal Regulations section 388.113(c)(1). This information should not be supplied to third party (non-SCE) entities without the required authorization /approval in advance per SCE-OPS-CEII-PL-451. </b></p>
                <div style={checkboxContainerStyle}>
                    <input
                        type="checkbox"
                        id="termsCheckbox"
                        checked={isChecked}
                        onChange={(e) => setIsChecked(e.target.checked)}
                    />
                    <label htmlFor="termsCheckbox"> <b>I agree to the above terms and conditions</b></label>
                </div>
                <div style={modalButtonsStyle}>
                    <button className="button" onClick={handleAccept} disabled={!isChecked}>
                        Accept
                    </button>
                    <button className="button" onClick={handleCancel}>Cancel</button>
                </div>
            </div>
        </div>
    );
};

ConfirmModal.propTypes = {
    isOpen: PropTypes.bool.isRequired,
    onClose: PropTypes.func.isRequired
};

export default ConfirmModal;